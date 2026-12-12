// 쉼표가 빠진 곳: "계란 32.5g 후추 0.1g", "다시마(3g) 대파(10g)", "식초 2g. 소금 1g"
// 쉼표 대신 줄을 바꾸는 이유: "전분 5g 양념 마늘 2g"처럼 소제목이 함께 있으면 소제목도 찾아야 한다.
const MISSING_COMMA = /(\d\s*(?:g|kg|ml|㎖|cc)|\([^()]*\d[^()]*\))\.?\s*(?=[가-힣][^,:>\n()\d]*[\d(])/g;

/**
 * 레시피마다 다른 재료 글의 표기를 한 가지로 맞춘다.
 * 결과의 각 줄은 "재료, 재료, …" 또는 "소제목 : 재료, 재료, …"이다.
 */
export function cleanIngredientText(raw: string): string[] {
  return (
    raw
      .replace(/\r/g, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/?[a-z]+>/gi, "")
      .replace(/"/g, "")
      .replace(/\(\(/g, "(")
      // 괄호 안에서 줄이 바뀐 경우를 잇는다: "30g(2큰\n술)"
      .replace(/\(([^()\n]*)\n([^()\n]*)\)/g, "($1$2)")
      // "[소스소개] 양념장:"처럼 바로 뒤에 진짜 소제목이 온다. 닫는 괄호가 빠진 글도 있다.
      .replace(/\[\s*\d+인분\s*\]|\[소스\s*소개\]?/g, "\n")
      .replace(/\[([^\]\n]+)\]/g, "\n$1 : ")
      // "소금 0.5g - 양념장 : 고추장 3g"의 소제목을 새 줄로 옮긴다.
      .replace(/\s+-\s*(?=[^,:\n]*:)/g, "\n")
      .replace(MISSING_COMMA, "$1\n")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => !isNoise(line))
  );
}

function isNoise(line: string): boolean {
  return /^[●·•■○*\-\s]*$/.test(line) || /^\d+인분\s*기준$/.test(line);
}
