"use client";

import { useSyncExternalStore } from "react";
import {
  findFocusedIngredient,
  listFridgeIngredients,
  type FridgeChoices,
  type FridgeIngredient,
} from "@/lib/fridge/fridgeIngredients";
import type { Fridge } from "@/lib/fridge/types";

// 켜고 끈 결과는 이 탭에만 둔다. 재료 이름이 아니라 id만 저장한다.
const STORAGE_KEY = "fridge-choices";
const NO_CHOICES = "{}";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readChoices(): string {
  return sessionStorage.getItem(STORAGE_KEY) ?? NO_CHOICES;
}

export function chooseFridgeIngredient(id: string, isOn: boolean) {
  const choices: FridgeChoices = { ...JSON.parse(readChoices()), [id]: isOn };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(choices));
  for (const listener of listeners) listener();
}

type Selection =
  | { status: "signedOut" }
  | { status: "failed" }
  | {
      status: "loaded";
      ingredients: FridgeIngredient[];
      /** 켜져 있는 재료 */
      names: string[];
      /** 이 재료가 들어가는 요리만 볼 때의 재료 */
      focus: FridgeIngredient | null;
    };

/** 추천 목록과 레시피 상세가 같은 냉장고 재료로 계산하게 한다. */
export function useFridgeSelection(fridge: Fridge | null, focusId: string | null = null): Selection {
  const choices = useSyncExternalStore(subscribe, readChoices, () => NO_CHOICES);

  if (!fridge) return { status: "failed" };
  if (fridge.status !== "loaded") return { status: fridge.status };
  const ingredients = listFridgeIngredients(fridge.items, fridge.today, JSON.parse(choices));
  const names = ingredients.filter(({ isOn }) => isOn).map(({ name }) => name);
  const focus = findFocusedIngredient(fridge.items, ingredients, focusId);
  return { status: "loaded", ingredients, names, focus };
}
