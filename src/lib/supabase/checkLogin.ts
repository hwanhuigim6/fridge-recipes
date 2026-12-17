import { isAuthRetryableFetchError, type SupabaseClient } from "@supabase/supabase-js";

// 로그인 서버가 답하지 않으면 라이브러리가 25초 넘게 다시 시도한다.
// 그동안 레시피 화면까지 늦어지지 않도록 3초만 기다린다.
const TIMEOUT_MS = 3000;

/**
 * 로그인 쿠키가 진짜인지 확인한다. 만료가 가까우면 이때 새 쿠키로 바뀐다.
 * getSession()은 쿠키 내용을 그대로 믿으므로, 서명까지 확인하는 getClaims()를 쓴다.
 */
export async function checkLogin(supabase: SupabaseClient) {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => resolve("timeout"), TIMEOUT_MS);
  });
  const result = await Promise.race([supabase.auth.getClaims(), timeout]);
  clearTimeout(timer);

  if (result === "timeout") {
    console.error(`로그인 서버가 ${TIMEOUT_MS / 1000}초 안에 답하지 않음`);
    return { status: "unknown" } as const;
  }
  if (result.data) return { status: "signedIn", claims: result.data.claims } as const;
  if (result.error && isAuthRetryableFetchError(result.error)) {
    console.error("로그인 서버에 연결하지 못함:", result.error.status, result.error.message);
    return { status: "unknown" } as const;
  }
  return { status: "signedOut" } as const;
}
