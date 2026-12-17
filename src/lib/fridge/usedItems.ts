import { toIngredientKey } from "../recipes/ingredientKey";
import { matchRecipe, toOwnedKeys } from "../recipes/recommend";
import type { Need } from "../recipes/types";
import type { FridgeItem } from "./types";

/**
 * 이 요리에 썼을 만한 냉장고 재료. 정말 썼는지와 다 썼는지는 알 수 없으므로 사용자가 고른다.
 * 이름이 같은 재료가 여러 개면 기한과 메모를 보고 고를 수 있게 모두 남긴다.
 */
export function findUsedItems(needs: Need[], items: FridgeItem[]): FridgeItem[] {
  const owned = toOwnedKeys(items.map(({ name }) => name));
  const match = matchRecipe(needs, owned, { excludeSeasonings: false });
  if (!match) return [];

  // 레시피에 적힌 재료가 없으면 대신 쓸 수 있는 재료를 썼을 수 있다.
  const substitutes = match.missing.flatMap(({ substitute }) => substitute?.key ?? []);
  const usedKeys = new Set([...match.have, ...substitutes]);
  return items.filter(({ name }) => usedKeys.has(toIngredientKey(name)));
}
