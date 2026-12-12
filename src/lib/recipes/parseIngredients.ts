import { cleanIngredientText } from "./cleanIngredientText";
import type { ParsedIngredient } from "./types";

export type ParseResult = {
  ingredients: ParsedIngredient[];
  /** 사람이 원문을 확인해야 하는 이유. 비어 있으면 문제를 찾지 못한 것이다. */
  problems: string[];
};

const AMOUNT_START =
  /[\d½⅓⅔¼¾⅛]|약간|적당량|소량|필요량|기호에\s*따라|사방\s*(?=\d)|(?<=[\s)])각각?\s*(?=\d)/g;

// 숫자로 시작하는 이름: "2가지색 파프리카", "3배 식초"
const COUNT_IN_NAME = /^\d+\s*(?:가지|배\s)/;

// 기호 없이 첫 재료 앞에 붙는 소제목: "육수 물(250g)", "고기 삶는 재료 양파(15g)"
// 뒤에 분량만 있으면("시금치우유 소스 5g") 소제목이 아니라 재료다.
const INLINE_HEADING =
  /^((?:\S+\s+){0,2}\S*(?:재료|육수|양념|양념장|소스|드레싱|반죽|고명|곁들임|장식|토핑|밑간))\s+(?![\d½⅓⅔¼¾⅛(]|약간|적당량|소량)(.+)$/;

// 앞 재료의 분량 뒤에 소제목이 이어진 경우: "통깨 1.5 양념장", "물(300g) 양념"
const AMOUNT_THEN_HEADING = /^(.*?\d[^\s(]*(?:\([^)]*\))?)\s+([^\d(]+(?:\([^)]*\))?)$/;

const MAX_NAME_LENGTH = 15;

// 띄어 쓴 이름이 소제목 때문인지 구분하려고, 이름 앞에 흔히 오는 말을 적는다.
const COMMON_PREFIX =
  /^(다진|볶은|마른|말린|삶은|데친|찐|불린|손질된|붉은|노란|흰|냉동|통조림|채 썬|얇게 썬|송송 썬|어슷 썬)\s/;

export function parseIngredients(raw: string): ParseResult {
  const items: ParsedIngredient[] = [];
  const headings: string[] = [];
  const problems: string[] = [];
  let group: string | null = null;

  const startGroup = (heading: string) => {
    group = heading;
    headings.push(heading);
    if (/[\d<>[\]]/.test(heading.replace(/\d$/, "")) || heading.length > MAX_NAME_LENGTH) {
      problems.push(`소제목이 이상함: ${heading}`);
    }
  };

  const addItem = (text: string): ParsedIngredient => {
    const item = { ...splitNameAndAmount(text), group };
    items.push(item);
    problems.push(...findProblems(item));
    return item;
  };

  for (const line of cleanIngredientText(raw)) {
    const pieces = splitByComma(line);

    if (isHeadingLine(line, pieces)) {
      startGroup(cleanHeading(line));
      continue;
    }

    pieces.forEach((piece, index) => {
      const { before, heading, rest } = takeHeading(piece, index === 0);
      if (before) addItem(before);
      if (heading) startGroup(heading);
      if (!rest) return;

      const item = addItem(rest);
      if (index === 0 && mayIncludeHeading(rest, item.name)) {
        problems.push(`소제목이 붙었을 수 있음: ${item.name}`);
      }
    });
  }

  const ingredients = items.filter((item) => item.name && !isHomemadeSauce(item, headings));
  if (ingredients.length === 0) problems.push("재료를 하나도 찾지 못함");

  return { ingredients, problems };
}

function splitByComma(line: string): string[] {
  const pieces: string[] = [];
  let depth = 0;
  let current = "";

  for (const char of line) {
    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === "," && depth === 0) {
      pieces.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  pieces.push(current);

  return pieces.map((piece) => piece.trim()).filter(Boolean);
}

/** 쉼표도 분량도 없는 줄은 소제목으로 본다: "배합초", "●주재료" */
function isHeadingLine(line: string, pieces: string[]): boolean {
  const hasComma = line.includes(",");
  const hasSeparator = /[:>]/.test(line);
  return pieces.length === 1 && !hasComma && !hasSeparator && findAmountIndex(line) === -1;
}

function cleanHeading(text: string): string {
  return (
    text
      .replace(/^[●·•■○*\-\s]+/, "")
      // "육수(100g)", "고기양념(5인분)"의 분량은 소제목이 아니다.
      .replace(/\([^)]*\d[^)]*\)$/, "")
      .trim()
      // 자리를 맞추려고 띄어 쓴 두 글자: "반 죽"
      .replace(/^(\S)\s+(\S)$/, "$1$2")
  );
}

type Heading = { before: string | null; heading: string | null; rest: string };

function takeHeading(piece: string, isFirstInLine: boolean): Heading {
  const separated = piece.match(/^([^:>]*?)\s*[:>]\s*(.*)$/);
  if (separated) {
    const [, left, rest] = separated;
    const joined = left.match(AMOUNT_THEN_HEADING);
    return joined
      ? { before: joined[1], heading: cleanHeading(joined[2]), rest }
      : { before: null, heading: cleanHeading(left), rest };
  }

  const inParens = piece.match(/^\(([^)\d]+)\)\s*(.+)$/);
  if (inParens) return { before: null, heading: inParens[1].trim(), rest: inParens[2] };

  const text = piece.replace(/^[●·•■○*\-\s]+/, "");
  const inline = isFirstInLine ? text.match(INLINE_HEADING) : null;
  if (inline) return { before: null, heading: inline[1], rest: inline[2] };

  return { before: null, heading: null, rest: text };
}

function findAmountIndex(text: string): number {
  for (const match of text.matchAll(AMOUNT_START)) {
    if (!COUNT_IN_NAME.test(text.slice(match.index))) return match.index;
  }
  return -1;
}

function splitNameAndAmount(text: string): Omit<ParsedIngredient, "group"> {
  const amountIndex = findAmountIndex(text);
  if (amountIndex === -1) return { name: cleanName(text), note: null, amount: null };

  const before = text.slice(0, amountIndex);
  const openIndex = before.lastIndexOf("(");
  const isInsideParens = openIndex > before.lastIndexOf(")");
  if (!isInsideParens) {
    return { name: cleanName(before), note: null, amount: text.slice(amountIndex).trim() };
  }

  // "콩(백태, 5g)" → 이름 콩, 설명 백태, 분량 5g
  const parts = text
    .slice(openIndex + 1)
    .replace(/\)\s*$/, "")
    .split(",")
    .map((part) => part.trim());
  const amounts = parts.filter((part) => findAmountIndex(part) !== -1);
  const notes = parts.filter((part) => findAmountIndex(part) === -1);
  return {
    name: cleanName(text.slice(0, openIndex)),
    note: notes.join(", ") || null,
    amount: amounts.join(", "),
  };
}

function cleanName(text: string): string {
  return text.replace(/[①-⑳]/g, "").replace(/\s+/g, " ").trim();
}

/** 같은 레시피의 다른 소제목에서 만드는 소스는 사야 하는 재료가 아니다. */
function isHomemadeSauce(item: ParsedIngredient, headings: string[]): boolean {
  const compact = (text: string) => text.replace(/\s/g, "");
  return headings.some(
    (heading) => heading !== item.group && compact(heading) === compact(item.name),
  );
}

/** 소제목을 재료 앞에 붙여 쓰는 레시피는 분량을 모두 괄호에 적는다: "저염재래된장 콩(백태, 5g)" */
function mayIncludeHeading(text: string, name: string): boolean {
  const isAmountInParens = text.startsWith(`${name}(`);
  return isAmountInParens && name.includes(" ") && !COMMON_PREFIX.test(name);
}

function findProblems(item: ParsedIngredient): string[] {
  const { name, amount } = item;
  if (!name) return [`이름이 비었음 (분량 "${amount}")`];

  const problems: string[] = [];
  const count = (char: string) => name.split(char).length - 1;
  if (count("(") !== count(")")) problems.push(`이름의 괄호가 깨짐: ${name}`);
  if (/[:<>[\]*]/.test(name)) problems.push(`이름에 기호가 남음: ${name}`);
  if (name.length > MAX_NAME_LENGTH) problems.push(`이름이 너무 김: ${name}`);
  if (amount === null) problems.push(`분량이 없음: ${name}`);
  if (amount && mayIncludeOtherItem(amount)) {
    problems.push(`분량에 다른 재료가 섞였을 수 있음: ${name} ${amount}`);
  }

  return problems;
}

/** 분량 뒤에 한글 이름이 또 나오면 쉼표가 빠진 것일 수 있다: "20g)m 적양배추(20g" */
function mayIncludeOtherItem(amount: string): boolean {
  const outsideParens = amount.replace(/\([^)]*\)/g, "");
  return /(?:\d|약간|적당량).*[\s[)][가-힣]{2,}/.test(outsideParens);
}
