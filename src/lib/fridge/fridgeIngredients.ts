import { toIngredientKey } from "../recipes/ingredientKey";
import { describeExpiry, getExpiryStatus, sortByExpiry } from "./expiry";
import type { FridgeItem } from "./types";

/** 사용자가 직접 켜거나 끈 재료. 열쇠는 재료의 id이고, 손대지 않은 재료는 들어 있지 않다. */
export type FridgeChoices = Record<string, boolean>;

export type FridgeIngredient = {
  id: string;
  name: string;
  isOn: boolean;
  /** 소비기한이 지난 재료는 켤 수 없다. */
  canUse: boolean;
  /** 기한이 지난 재료에만 있다. 예: "유통기한 2일 지남" */
  warning: string | null;
};

/**
 * 추천에 쓸 냉장고 재료. 이름이 같은 재료가 여러 개면 쓸 수 있는 것 하나만 남긴다.
 * 유통기한이 지난 재료는 꺼 두고, 사용자가 직접 켜야 쓴다.
 */
export function listFridgeIngredients(
  items: FridgeItem[],
  today: string,
  choices: FridgeChoices,
): FridgeIngredient[] {
  const best = new Map<string, FridgeItem>();
  for (const item of sortByExpiry(items)) {
    const key = toIngredientKey(item.name);
    const current = best.get(key);
    if (!current || rankUsability(item, today) < rankUsability(current, today)) best.set(key, item);
  }

  return [...best.values()].map((item) => {
    const rank = rankUsability(item, today);
    const canUse = rank < 2;
    return {
      id: item.id,
      name: item.name,
      isOn: canUse && (choices[item.id] ?? rank === 0),
      canUse,
      warning: rank === 0 ? null : describeExpiry(item, today),
    };
  });
}

/** 켜져 있거나 직접 켤 수 있는 재료가 하나라도 있는지 */
export function hasUsableIngredient(ingredients: FridgeIngredient[]): boolean {
  return ingredients.some(({ canUse }) => canUse);
}

/**
 * "이 재료를 넣은 요리만 보기"로 고른 재료. 그사이 냉장고에서 빼거나 꺼서 쓸 수 없으면 null이다.
 * 같은 재료가 여러 개면 목록에는 하나만 남으므로, id가 아니라 같은 재료인지로 찾는다.
 */
export function findFocusedIngredient(
  items: FridgeItem[],
  ingredients: FridgeIngredient[],
  focusId: string | null,
): FridgeIngredient | null {
  const focused = items.find(({ id }) => id === focusId);
  if (!focused) return null;
  const key = toIngredientKey(focused.name);
  return ingredients.find(({ name, isOn }) => isOn && toIngredientKey(name) === key) ?? null;
}

/** 냉장고에 있지만 기한이 지나서 빼고 계산한 재료. 레시피에서 "없음"으로 나온 것만 고른다. */
export function listPassedNames(ingredients: FridgeIngredient[], missingKeys: string[]): string[] {
  return ingredients
    .filter(({ isOn, warning }) => warning && !isOn)
    .map(({ name }) => name)
    .filter((name) => missingKeys.includes(toIngredientKey(name)));
}

/** 0: 그냥 써도 됨, 1: 유통기한이 지남, 2: 소비기한이 지나 쓸 수 없음 */
function rankUsability(item: FridgeItem, today: string): 0 | 1 | 2 {
  const status = getExpiryStatus(item, today);
  if (status === "useByPassed") return 2;
  return status === "sellByPassed" ? 1 : 0;
}
