import { cache } from "react";
import { getToday } from "@/lib/date/koreanDate";
import { dbTimeout, openUserDb, toWriteResult, type WriteResult } from "@/lib/userData/userDb";
import { sortByExpiry } from "./expiry";
import type { Fridge, FridgeItemInput } from "./types";

const TABLE = "fridge_items";

/** 로그인한 사람의 냉장고 */
export const loadFridge = cache(async (): Promise<Fridge> => {
  const { supabase, problem } = await openUserDb();
  if (problem) return { status: problem };

  const { data, error } = await supabase
    .from(TABLE)
    .select("id, name, expiresOn:expires_on, expiryKind:expiry_kind, memo")
    .abortSignal(dbTimeout());
  if (error) {
    console.error("냉장고를 불러오지 못함:", error.code, error.message);
    return { status: "failed" };
  }
  return { status: "loaded", items: sortByExpiry(data), today: getToday(new Date()) };
});

export async function insertFridgeItem(input: FridgeItemInput): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { error } = await supabase.from(TABLE).insert(toRow(input)).abortSignal(dbTimeout());
  return toWriteResult("냉장고 재료 추가", error, 1);
}

export async function updateFridgeItem(id: string, input: FridgeItemInput): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { data, error } = await supabase
    .from(TABLE)
    .update(toRow(input))
    .eq("id", id)
    .select("id")
    .abortSignal(dbTimeout());
  return toWriteResult("냉장고 재료 수정", error, data?.length ?? 0);
}

export async function deleteFridgeItem(id: string): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { data, error } = await supabase
    .from(TABLE)
    .delete()
    .eq("id", id)
    .select("id")
    .abortSignal(dbTimeout());
  return toWriteResult("냉장고 재료 삭제", error, data?.length ?? 0);
}

function toRow({ name, expiresOn, expiryKind, memo }: FridgeItemInput) {
  return { name, expires_on: expiresOn, expiry_kind: expiryKind, memo };
}
