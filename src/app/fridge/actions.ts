"use server";

import { readFridgeItemForm, type FridgeItemErrors } from "@/lib/fridge/fridgeItemForm";
import { deleteFridgeItem, insertFridgeItem, updateFridgeItem } from "@/lib/fridge/fridgeStore";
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

export async function removeFridgeItem(id: string): Promise<ActionResult> {
  const result = await deleteFridgeItem(id);
  // 다른 기기에서 먼저 뺀 재료다. 원하던 대로 되었으므로 목록만 새로 보여 준다.
  return finishWrite(result === "notFound" ? "done" : result, ALREADY_REMOVED);
}
