"use server";

import { recipeSummaryById } from "@/data/recipeSummaryById";
import { readCookLogForm, type CookLogErrors } from "@/lib/cookLogs/cookLogForm";
import { deleteCookLog, insertCookLog, updateCookLog } from "@/lib/cookLogs/cookLogStore";
import { getToday } from "@/lib/date/koreanDate";
import { loadFridge } from "@/lib/fridge/fridgeStore";
import type { Fridge } from "@/lib/fridge/types";
import { findUsedItems } from "@/lib/fridge/usedItems";
import { finishWrite } from "@/lib/userData/finishWrite";
import { SAVE_FAILURE, type ActionResult } from "@/lib/userData/messages";

const ALREADY_REMOVED = "다른 곳에서 이미 지운 기록이에요. 새로고침해 주세요.";

export type CookLogSaveResult = ActionResult | { status: "invalid"; errors: CookLogErrors };

/** usedInFridge에는 냉장고 재료 중 이 요리에 썼을 만한 것만 들어 있다. */
export type CookLogAddResult =
  | { status: "done"; usedInFridge: Fridge }
  | Exclude<CookLogSaveResult, { status: "done" }>;

export async function addCookLog(recipeId: number, form: FormData): Promise<CookLogAddResult> {
  // 서버 액션은 화면을 거치지 않고도 부를 수 있으므로, 있는 레시피인지 확인한다.
  const recipe = recipeSummaryById.get(recipeId);
  if (!recipe) return SAVE_FAILURE;

  const { input, errors } = readCookLogForm(form, getToday(new Date()));
  if (errors) return { status: "invalid", errors };

  // 냉장고를 읽느라 저장이 늦어 보이지 않게 함께 한다.
  const [written, fridge] = await Promise.all([insertCookLog(recipeId, input), loadFridge()]);
  const result = finishWrite(written, SAVE_FAILURE.message);
  if (result.status !== "done") return result;
  if (fridge.status !== "loaded") return { status: "done", usedInFridge: fridge };
  const items = findUsedItems(recipe.needs, fridge.items);
  return { status: "done", usedInFridge: { ...fridge, items } };
}

export async function editCookLog(id: string, form: FormData): Promise<CookLogSaveResult> {
  const { input, errors } = readCookLogForm(form, getToday(new Date()));
  if (errors) return { status: "invalid", errors };
  return finishWrite(await updateCookLog(id, input), ALREADY_REMOVED);
}

export async function removeCookLog(id: string): Promise<ActionResult> {
  return finishWrite(await deleteCookLog(id), ALREADY_REMOVED);
}
