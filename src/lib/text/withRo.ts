const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const FINAL_CONSONANTS = 28;
const FINAL_RIEUL = 8;

/** "두부로", "표고버섯으로", "마늘로"처럼 받침에 맞는 조사를 붙인다. */
export function withRo(word: string): string {
  const code = word.charCodeAt(word.length - 1);
  if (!(code >= HANGUL_START && code <= HANGUL_END)) return `${word}(으)로`;

  const final = (code - HANGUL_START) % FINAL_CONSONANTS;
  return final === 0 || final === FINAL_RIEUL ? `${word}로` : `${word}으로`;
}
