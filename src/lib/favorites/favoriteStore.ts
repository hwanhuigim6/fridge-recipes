import { cache } from "react";
import { dbTimeout, openUserDb, toWriteResult, type WriteResult } from "@/lib/userData/userDb";

const TABLE = "favorites";
/** 이미 있는 행을 또 넣을 때 Postgres가 주는 오류 번호 */
const ALREADY_EXISTS = "23505";

export type Favorites =
  | { status: "signedOut" }
  // 불러오지 못한 것을 "저장 안 함"으로 보여 주면 사실과 다르다.
  | { status: "failed" }
  | { status: "loaded"; recipeIds: number[] };

/** 로그인한 사람이 저장한 요리. 최근에 저장한 것이 앞에 온다. */
export const loadFavorites = cache(async (): Promise<Favorites> => {
  const { supabase, problem } = await openUserDb();
  if (problem) return { status: problem };

  const { data, error } = await supabase
    .from(TABLE)
    .select("recipe_id")
    .order("created_at", { ascending: false })
    .abortSignal(dbTimeout());
  if (error) {
    console.error("저장한 요리를 불러오지 못함:", error.code, error.message);
    return { status: "failed" };
  }
  return { status: "loaded", recipeIds: data.map((row) => row.recipe_id) };
});

export async function insertFavorite(recipeId: number): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { error } = await supabase
    .from(TABLE)
    .insert({ recipe_id: recipeId })
    .abortSignal(dbTimeout());
  // 다른 기기에서 먼저 저장한 요리다.
  if (error?.code === ALREADY_EXISTS) return "done";
  return toWriteResult("요리 저장", error, 1);
}

export async function deleteFavorite(recipeId: number): Promise<WriteResult> {
  const { supabase, problem } = await openUserDb();
  if (problem) return problem;

  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq("recipe_id", recipeId)
    .abortSignal(dbTimeout());
  // 다른 기기에서 먼저 해제했어도 원하던 대로 된 것이라, 지워진 수는 보지 않는다.
  return toWriteResult("요리 저장 해제", error, 1);
}
