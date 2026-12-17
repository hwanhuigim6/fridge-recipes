export const MEMO_MAX = 100;

export function readText(form: FormData, field: string): string {
  const value = form.get(field);
  return typeof value === "string" ? value.trim() : "";
}

/** DB와 같은 방법으로 센다. length는 그림 문자 하나를 2로 센다. */
export function countLetters(text: string): number {
  return [...text].length;
}

export function checkMemo(memo: string): string | null {
  return countLetters(memo) > MEMO_MAX ? `메모는 ${MEMO_MAX}자까지 적을 수 있어요.` : null;
}
