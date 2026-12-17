/** 띄어쓰기와 관계없이 이름에 검색어가 들어간 것을 찾는다. 검색어로 시작하는 것이 먼저 나온다. */
export function searchByName<T extends { name: string }>(recipes: T[], query: string): T[] {
  const word = normalize(query);
  if (!word) return recipes;

  const found = recipes.filter(({ name }) => normalize(name).includes(word));
  const startsWithWord = ({ name }: T) => normalize(name).startsWith(word);
  return [
    ...found.filter(startsWithWord),
    ...found.filter((recipe) => !startsWithWord(recipe)),
  ];
}

function normalize(text: string): string {
  return text.replace(/\s+/g, "").toLowerCase();
}
