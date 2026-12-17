import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { checkLogin } from "./checkLogin";
import { COOKIE_OPTIONS, readSupabaseConfig } from "./config";

/**
 * 만료가 가까운 로그인 쿠키를 새것으로 바꾼다. 이 일을 하지 않으면 사용자가 저절로 로그아웃된다.
 * 바뀐 쿠키는 이번 요청의 화면(request)과 브라우저(response)에 모두 전달해야 한다.
 */
export async function refreshSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const isSignedIn = request.cookies.getAll().some(({ name }) => name.startsWith("sb-"));
  const config = readSupabaseConfig(process.env);
  if (!isSignedIn || !config) return response;

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookieOptions: COOKIE_OPTIONS,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // 로그인 쿠키가 든 응답을 중간 서버가 저장해 다른 사람에게 보내지 않도록 하는 헤더.
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  await checkLogin(supabase);
  return response;
}
