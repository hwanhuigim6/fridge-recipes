/**
 * 요리 종류로 거른다.
 * 주소가 잘렸거나 손으로 고쳐서 모르는 종류가 오면, 고르는 칸이 "전체"로 보이므로 목록도 전체를 보여 준다.
 */
export function filterByCategory<T extends { category: string }>(
  recipes: T[],
  category: string | null,
): T[] {
  const found = recipes.filter((recipe) => recipe.category === category);
  // 종류는 레시피에서 뽑은 것이라, 아는 종류면 요리가 하나는 있다.
  return found.length > 0 ? found : recipes;
}
