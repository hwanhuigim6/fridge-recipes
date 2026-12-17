import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/supabase/refreshSession";

/** 화면을 만들기 전에 먼저 실행된다. (Next.js 15까지의 middleware) */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 카카오 창을 오래 열어 두었다가 이어서 로그인하면, Supabase가 콜백 주소가 아니라 첫 화면으로 오류를 돌려보낸다.
  if (pathname === "/" && searchParams.has("error_code")) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    return NextResponse.redirect(callbackUrl);
  }

  return refreshSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
