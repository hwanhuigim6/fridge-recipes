import { cache } from "react";
import { getToday } from "@/lib/date/koreanDate";
import { dbTimeout, openUserDb, toWriteResult, type WriteResult } from "@/lib/userData/userDb";
import type { CookLogInput, CookLogs } from "./types";

const TABLE = "cook_logs";

/** 로그인한 사람이 해 먹은 요리. 최근에 먹은 것이 앞에 오고, 같은 날이면 나중에 적은 것이 앞에 온다. */
export const loadCookLogs = cache(async (): Promise<CookLogs> => {
  const { supabase, problem } = await openUserDb();
  if (problem) return { status: problem };

  const { data, error } = await supabase
    .from(TABLE)
    .select("id, recipeId:recipe_id, cookedOn:cooked_on, rating, memo")
    .order("cooked_on", { ascending: false })
    .order("created_at", { ascending: false })
    .abortSignal(dbTimeout());
  if (error) {
    console.error("요리 기록을 불러오지 못함:", error.code, error.message);
    return { status: "failed" };
  }
  return { status: "loaded", logs: data, today: getToday(new Date()) };
});

export async function insertCookLog(recipeId: number, input: CookLogInput): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { error } = await supabase
    .from(TABLE)
    .insert({ recipe_id: recipeId, ...toRow(input) })
    .abortSignal(dbTimeout());
  return toWriteResult("요리 기록 추가", error, 1);
}

export async function updateCookLog(id: string, input: CookLogInput): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { data, error } = await supabase
    .from(TABLE)
    .update(toRow(input))
    .eq("id", id)
    .select("id")
    .abortSignal(dbTimeout());
  return toWriteResult("요리 기록 수정", error, data?.length ?? 0);
}

export async function deleteCookLog(id: string): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { error } = await supabase.from(TABLE).delete().eq("id", id).abortSignal(dbTimeout());
  // 다른 기기에서 먼저 지웠어도 원하던 대로 된 것이라, 지워진 수는 보지 않는다.
  return toWriteResult("요리 기록 삭제", error, 1);
}

function toRow({ cookedOn, rating, memo }: CookLogInput) {
  return { cooked_on: cookedOn, rating, memo };
}
