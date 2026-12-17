import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { COOKIE_OPTIONS, readSupabaseConfig } from "./config";

/** 서버 컴포넌트, 서버 액션, 라우트에서 쓰는 Supabase 연결. 설정이 없으면 null. */
export async function createSupabaseClient() {
  const cookieStore = await cookies();
  const config = readSupabaseConfig(process.env);
  if (!config) return null;

  return createServerClient(config.url, config.publishableKey, {
    cookieOptions: COOKIE_OPTIONS,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // 서버 컴포넌트는 쿠키를 쓸 수 없어 여기로 온다.
          // 로그인 쿠키를 새로 쓰는 일은 proxy.ts가 맡으므로 넘어가도 된다.
        }
      },
    },
  });
}
