import { PREFIXES, PREFIX_WORDS, SPELLINGS, SUFFIXES, SYNONYMS } from "./ingredientTables";

const keyByName = new Map(
  Object.entries(SYNONYMS).flatMap(([key, names]) => names.map((name) => [name, key] as const)),
);

/**
 * 재료 이름을 표준명으로 바꾼다. 표준명이 완전히 같을 때만 같은 재료로 본다.
 * "다진 쇠고기" → "소고기", "마늘다진것" → "마늘". "다진"처럼 재료가 없는 말은 빈 문자열이 된다.
 */
export function toIngredientKey(name: string): string {
  // "돼지고기(삼겹살)", "표고버섯(마른것)"은 괄호를 지우면 다른 재료가 된다.
  const withNote = keyByName.get(joinWords(name.replace(/[()]/g, " ")));
  if (withNote) return withNote;

  let text = joinWords(name.replace(/\([^)]*\)?/g, " "));

  // "미니양배추"처럼 손질 표현을 떼면 다른 재료가 되는 이름이 있어, 떼기 전에 표를 먼저 본다.
  while (text && !keyByName.has(text)) {
    const shorter = removeOneModifier(text);
    if (shorter === text) return text;
    text = shorter;
  }
  return keyByName.get(text) ?? text;
}

function joinWords(name: string): string {
  const words = name.trim().split(/\s+/);
  while (words.length > 1 && PREFIX_WORDS.includes(words[0])) words.shift();
  return SPELLINGS.reduce((text, [from, to]) => text.replaceAll(from, to), words.join(""));
}

function removeOneModifier(text: string): string {
  // 앞을 먼저 떼면 "다진 것"에서 "것"이 재료로 남는다.
  const suffix = SUFFIXES.find((word) => text.endsWith(word));
  if (suffix) return text.slice(0, -suffix.length);
  const prefix = PREFIXES.find((word) => text.startsWith(word));
  if (prefix) return text.slice(prefix.length);
  return text;
}
