import { toIngredientKey } from "./ingredientKey";
import type { Need } from "./types";

/** 처음에 보여 줄 재료. 자취생이 흔히 두는 것 중 레시피에 자주 나오는 것으로 골랐다. */
export const QUICK_INGREDIENTS = [
  "달걀",
  "두부",
  "양파",
  "대파",
  "마늘",
  "당근",
  "감자",
  "애호박",
  "김치",
  "돼지고기",
  "표고버섯",
  "우유",
];

/** 쉼표로 나눠 적은 재료를 더한다. 이미 있는 재료(계란과 달걀도 같은 것)와 재료가 아닌 말은 뺀다. */
export function addIngredients(selected: string[], input: string): string[] {
  const names = [...selected];
  for (const part of input.split(/[,\n]/)) {
    const name = part.trim().replace(/\s+/g, " ");
    if (toIngredientKey(name) && !hasIngredient(names, name)) names.push(name);
  }
  return names;
}

export function removeIngredient(selected: string[], name: string): string[] {
  const key = toIngredientKey(name);
  return selected.filter((item) => toIngredientKey(item) !== key);
}

export function hasIngredient(selected: string[], name: string): boolean {
  const key = toIngredientKey(name);
  return selected.some((item) => toIngredientKey(item) === key);
}

/** 입력 칸에서 추천할 재료 이름. 자주 나오는 순서이고, 한 번만 나오는 재료는 뺀다. */
export function listIngredientNames(recipes: { needs: Need[] }[]): string[] {
  const counts = new Map<string, number>();
  for (const { key } of recipes.flatMap(({ needs }) => needs)) {
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([key]) => key);
}
