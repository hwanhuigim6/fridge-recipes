import { io } from "next/cache";
import { cache } from "react";
import { checkLogin } from "@/lib/supabase/checkLogin";
import { createSupabaseClient } from "@/lib/supabase/server";

export type LoginState =
  | { status: "signedIn"; userId: string; name: string }
  | { status: "signedOut" }
  // 로그인 서버에 연결하지 못한 경우. "로그아웃됨"으로 보여 주면 사실과 다르다.
  | { status: "unknown" };

const DEFAULT_NAME = "이름 없음";

/** 지금 로그인한 사람을 확인한다. 한 번 화면을 만드는 동안에는 여러 곳에서 불러도 한 번만 실행된다. */
export const getLoginState = cache(async (): Promise<LoginState> => {
  // 만료 확인에 현재 시각을 쓰므로, 화면을 미리 만들어 둘 때가 아니라 요청이 왔을 때 실행한다.
  await io();
  const supabase = await createSupabaseClient();
  if (!supabase) return { status: "signedOut" };

  const login = await checkLogin(supabase);
  if (login.status !== "signedIn") return login;
  return {
    status: "signedIn",
    userId: login.claims.sub,
    name: readName(login.claims.user_metadata),
  };
});

/** 카카오 동의 화면에서 닉네임을 주지 않은 사람은 이름이 비어 있다. */
function readName(metadata: Record<string, unknown> | undefined): string {
  const name = metadata?.name ?? metadata?.full_name ?? metadata?.preferred_username;
  return typeof name === "string" && name.trim() ? name.trim() : DEFAULT_NAME;
}
