import type { NextRequest } from "next/server";
import { toLoginError } from "@/lib/auth/loginError";
import { createSupabaseClient } from "@/lib/supabase/server";

/** 카카오 로그인을 마치고 돌아오는 주소. 받은 코드를 로그인 쿠키로 바꾼다. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (!code) {
    console.error(
      "카카오 로그인 실패:",
      searchParams.get("error"),
      searchParams.get("error_code"),
      searchParams.get("error_description"),
    );
    return goTo(`/login?error=${toLoginError(searchParams)}`);
  }

  const supabase = await createSupabaseClient();
  if (!supabase) return goTo("/login?error=unavailable");

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("로그인 코드 교환 실패:", error.code, error.message);
    return goTo("/login?error=failed");
  }
  return goTo("/fridge");
}

function goTo(path: string) {
  return new Response(null, {
    status: 303,
    // 로그인 쿠키가 든 응답이 중간 서버에 저장되지 않게 한다.
    headers: { Location: path, "Cache-Control": "private, no-store" },
  });
}
