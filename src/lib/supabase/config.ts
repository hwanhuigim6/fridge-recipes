export type SupabaseConfig = { url: string; publishableKey: string };

type Env = Record<string, string | undefined>;

/** 로그인 쿠키는 서버에서만 읽으므로, 브라우저의 스크립트가 훔쳐 갈 수 없게 막는다. */
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};

const URL_PATTERN = /^https:\/\/[a-z0-9]+\.supabase\.co$/;

/**
 * 환경변수에서 Supabase 설정을 읽는다.
 * 둘 다 비어 있으면 null을 돌려준다. 레시피는 로그인 없이도 볼 수 있으므로, 설정 없이 실행해도 멈추지 않는다.
 * 값이 잘못되었을 때는 오류를 낸다. 오류 문구에는 값을 넣지 않는다.
 */
export function readSupabaseConfig(env: Env): SupabaseConfig | null {
  const url = env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

  if (!url && !publishableKey) return null;

  // 주소 뒤에 /rest/v1 같은 경로가 붙으면 로그인 요청이 DB 주소로 가서 알아보기 어려운 오류가 난다.
  if (!URL_PATTERN.test(url)) {
    throw new Error(
      "SUPABASE_URL은 https://<프로젝트ID>.supabase.co 형식이어야 합니다. 뒤에 다른 경로를 붙이지 마세요.",
    );
  }
  // secret 키는 접근 규칙(RLS)을 무시하므로 실수로 넣으면 바로 멈춘다.
  if (!publishableKey.startsWith("sb_publishable_")) {
    throw new Error(
      "SUPABASE_PUBLISHABLE_KEY에는 sb_publishable_로 시작하는 공개 키를 넣어야 합니다.",
    );
  }
  return { url, publishableKey };
}
