"use server";

import { recipeSummaryById } from "@/data/recipeSummaryById";
import { readCookLogForm, type CookLogErrors } from "@/lib/cookLogs/cookLogForm";
import { deleteCookLog, insertCookLog, updateCookLog } from "@/lib/cookLogs/cookLogStore";
import { getToday } from "@/lib/date/koreanDate";
import { finishWrite } from "@/lib/userData/finishWrite";
import { SAVE_FAILURE, type ActionResult } from "@/lib/userData/messages";

const ALREADY_REMOVED = "다른 곳에서 이미 지운 기록이에요. 새로고침해 주세요.";

export type CookLogSaveResult = ActionResult | { status: "invalid"; errors: CookLogErrors };

export async function addCookLog(recipeId: number, form: FormData): Promise<CookLogSaveResult> {
  // 서버 액션은 화면을 거치지 않고도 부를 수 있으므로, 있는 레시피인지 확인한다.
  if (!recipeSummaryById.has(recipeId)) return SAVE_FAILURE;

  const { input, errors } = readCookLogForm(form, getToday(new Date()));
  if (errors) return { status: "invalid", errors };
  return finishWrite(await insertCookLog(recipeId, input), SAVE_FAILURE.message);
}

export async function editCookLog(id: string, form: FormData): Promise<CookLogSaveResult> {
  const { input, errors } = readCookLogForm(form, getToday(new Date()));
  if (errors) return { status: "invalid", errors };
  return finishWrite(await updateCookLog(id, input), ALREADY_REMOVED);
}

export async function removeCookLog(id: string): Promise<ActionResult> {
  return finishWrite(await deleteCookLog(id), ALREADY_REMOVED);
}
