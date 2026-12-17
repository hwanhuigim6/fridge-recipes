"use server";

import { readFridgeItemForm, type FridgeItemErrors } from "@/lib/fridge/fridgeItemForm";
import { deleteFridgeItems, insertFridgeItem, updateFridgeItem } from "@/lib/fridge/fridgeStore";
import { finishWrite } from "@/lib/userData/finishWrite";
import type { ActionResult } from "@/lib/userData/messages";

const ALREADY_REMOVED = "다른 곳에서 이미 뺀 재료예요. 새로고침해 주세요.";

type SaveResult = ActionResult | { status: "invalid"; errors: FridgeItemErrors };

/** id가 없으면 새로 넣고, 있으면 그 재료를 고친다. */
export async function saveFridgeItem(id: string | null, form: FormData): Promise<SaveResult> {
  const { input, errors } = readFridgeItemForm(form);
  if (errors) return { status: "invalid", errors };
  const result = id === null ? await insertFridgeItem(input) : await updateFridgeItem(id, input);
  return finishWrite(result, ALREADY_REMOVED);
}

export async function removeFridgeItems(ids: string[]): Promise<ActionResult> {
  return finishWrite(await deleteFridgeItems(ids), ALREADY_REMOVED);
}
