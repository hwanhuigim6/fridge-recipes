"use server";

import { refresh } from "next/cache";
import { readFridgeItemForm, type FridgeItemErrors } from "@/lib/fridge/fridgeItemForm";
import { deleteFridgeItem, insertFridgeItem, updateFridgeItem } from "@/lib/fridge/fridgeStore";
import { SAVE_FAILURE, SIGNED_OUT_FAILURE } from "@/lib/userData/messages";
import type { WriteResult } from "@/lib/userData/userDb";

export type ActionResult =
  | { status: "done" }
  | { status: "invalid"; errors: FridgeItemErrors }
  | { status: "failed"; message: string };

/** id가 없으면 새로 넣고, 있으면 그 재료를 고친다. */
export async function saveFridgeItem(id: string | null, form: FormData): Promise<ActionResult> {
  const { input, errors } = readFridgeItemForm(form);
  if (errors) return { status: "invalid", errors };
  return finish(id === null ? await insertFridgeItem(input) : await updateFridgeItem(id, input));
}

export async function removeFridgeItem(id: string): Promise<ActionResult> {
  const result = await deleteFridgeItem(id);
  // 다른 기기에서 먼저 뺀 재료다. 원하던 대로 되었으므로 목록만 새로 보여 준다.
  return finish(result === "notFound" ? "done" : result);
}

function finish(result: WriteResult): ActionResult {
  switch (result) {
    case "done":
      refresh();
      return { status: "done" };
    case "notFound":
      return { status: "failed", message: "다른 곳에서 이미 뺀 재료예요. 새로고침해 주세요." };
    case "signedOut":
      return SIGNED_OUT_FAILURE;
    case "failed":
      return SAVE_FAILURE;
  }
}
