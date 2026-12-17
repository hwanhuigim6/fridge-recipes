const MESSAGES = {
  cancelled: "카카오 로그인을 마치지 않고 돌아왔어요. 다시 시도해 주세요.",
  failed: "로그인하지 못했어요. 이 창에서 카카오 로그인을 다시 눌러 주세요.",
  unavailable: "지금은 로그인할 수 없어요. 레시피는 로그인하지 않아도 볼 수 있어요.",
};

export type LoginError = keyof typeof MESSAGES;

/** 카카오와 Supabase가 콜백 주소에 붙여 준 값을 보고 로그인 화면에 보여 줄 오류를 고른다. */
export function toLoginError(callbackParams: URLSearchParams): LoginError {
  return callbackParams.get("error") === "access_denied" ? "cancelled" : "failed";
}

/** 로그인 화면 주소의 ?error= 값을 안내 문구로 바꾼다. 모르는 값이면 아무것도 보여 주지 않는다. */
export function toLoginMessage(value: string | string[] | undefined): string | null {
  if (typeof value !== "string" || !Object.hasOwn(MESSAGES, value)) return null;
  return MESSAGES[value as LoginError];
}
