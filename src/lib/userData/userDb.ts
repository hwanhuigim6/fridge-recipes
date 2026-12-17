import { getLoginState } from "@/lib/auth/getLoginState";
import { createSupabaseClient } from "@/lib/supabase/server";

export type WriteResult = "done" | "notFound" | "signedOut" | "failed";

type DbError = { code: string; message: string } | null;

/** 로그인한 사람의 DB 연결. 누구의 행인지는 DB의 접근 규칙(RLS)이 가려 준다. */
export async function openUserDb() {
  const login = await getLoginState();
  const supabase = login.status === "signedIn" ? await createSupabaseClient() : null;
  if (supabase) return { supabase, problem: null };
  // 로그인 서버가 답하지 않은 것(unknown)은 로그아웃이 아니다.
  const problem = login.status === "signedOut" ? ("signedOut" as const) : ("failed" as const);
  return { supabase: null, problem };
}

/** DB가 답하지 않을 때 화면이 끝없이 기다리지 않게 한다. */
export function dbTimeout(): AbortSignal {
  return AbortSignal.timeout(5000);
}

/** 수정과 삭제는 맞는 행이 없어도 오류가 나지 않으므로, 바뀐 행의 수를 함께 본다. */
export function toWriteResult(action: string, error: DbError, changedRows: number): WriteResult {
  if (error) {
    console.error(`${action} 실패:`, error.code, error.message);
    return "failed";
  }
  return changedRows > 0 ? "done" : "notFound";
}
