"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function signInWithKakao() {
  const supabase = await createSupabaseClient();
  const origin = (await headers()).get("origin");
  if (!supabase || !origin) redirect("/login?error=unavailable");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "kakao",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error) {
    console.error("카카오 로그인을 시작하지 못함:", error.code, error.message);
    redirect("/login?error=failed");
  }
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createSupabaseClient();
  // 기본값(global)은 다른 기기까지 모두 로그아웃시키므로 이 기기만 로그아웃한다.
  const result = await supabase?.auth.signOut({ scope: "local" });
  if (result?.error) console.error("로그아웃 요청 실패:", result.error.code, result.error.message);
  redirect("/");
}
