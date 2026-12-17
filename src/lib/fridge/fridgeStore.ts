import { cache } from "react";
import { getLoginState } from "@/lib/auth/getLoginState";
import { createSupabaseClient } from "@/lib/supabase/server";
import { getToday, sortByExpiry } from "./expiry";
import type { Fridge, FridgeItemInput } from "./types";

const TABLE = "fridge_items";
// DB가 답하지 않을 때 화면이 끝없이 기다리지 않게 한다.
const TIMEOUT_MS = 5000;

export type WriteResult = "done" | "notFound" | "signedOut" | "failed";

/** 로그인한 사람의 냉장고. 누구의 재료인지는 DB의 접근 규칙(RLS)이 가려 준다. */
export const loadFridge = cache(async (): Promise<Fridge> => {
  const { supabase, problem } = await openFridge();
  if (problem) return { status: problem };

  const { data, error } = await supabase
    .from(TABLE)
    .select("id, name, expiresOn:expires_on, expiryKind:expiry_kind, memo")
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  if (error) {
    console.error("냉장고를 불러오지 못함:", error.code, error.message);
    return { status: "failed" };
  }
  return { status: "loaded", items: sortByExpiry(data), today: getToday(new Date()) };
});

export async function insertFridgeItem(input: FridgeItemInput): Promise<WriteResult> {
  const { supabase, problem } = await openFridge();
  if (problem) return problem;

  const { error } = await supabase
    .from(TABLE)
    .insert(toRow(input))
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  return toWriteResult("추가", error, 1);
}

export async function updateFridgeItem(id: string, input: FridgeItemInput): Promise<WriteResult> {
  const { supabase, problem } = await openFridge();
  if (problem) return problem;

  const { data, error } = await supabase
    .from(TABLE)
    .update(toRow(input))
    .eq("id", id)
    .select("id")
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  return toWriteResult("수정", error, data?.length ?? 0);
}

export async function deleteFridgeItem(id: string): Promise<WriteResult> {
  const { supabase, problem } = await openFridge();
  if (problem) return problem;

  const { data, error } = await supabase
    .from(TABLE)
    .delete()
    .eq("id", id)
    .select("id")
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  return toWriteResult("삭제", error, data?.length ?? 0);
}

async function openFridge() {
  const login = await getLoginState();
  const supabase = login.status === "signedIn" ? await createSupabaseClient() : null;
  if (supabase) return { supabase, problem: null };
  // 로그인 서버가 답하지 않은 것(unknown)은 로그아웃이 아니다.
  const problem = login.status === "signedOut" ? ("signedOut" as const) : ("failed" as const);
  return { supabase: null, problem };
}

function toRow({ name, expiresOn, expiryKind, memo }: FridgeItemInput) {
  return { name, expires_on: expiresOn, expiry_kind: expiryKind, memo };
}

type DbError = { code: string; message: string } | null;

/** 수정과 삭제는 맞는 행이 없어도 오류가 나지 않으므로, 바뀐 행의 수를 함께 본다. */
function toWriteResult(action: string, error: DbError, changedRows: number): WriteResult {
  if (error) {
    console.error(`냉장고 재료 ${action} 실패:`, error.code, error.message);
    return "failed";
  }
  return changedRows > 0 ? "done" : "notFound";
}
