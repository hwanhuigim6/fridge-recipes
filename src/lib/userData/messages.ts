/** 저장하거나 지운 결과. 실패하면 화면에 그대로 보여 줄 문구가 함께 온다. */
export type ActionResult = { status: "done" } | { status: "failed"; message: string };

/** 서버에 닿지 못했을 때. 저장됐는지 알 수 없으므로 "저장하지 못했다"고 하지 않는다. */
export const CONNECTION_FAILURE = {
  status: "failed",
  message: "서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.",
} as const;

export const SIGNED_OUT_FAILURE = {
  status: "failed",
  message: "로그인이 풀렸어요. 다시 로그인해 주세요.",
} as const;

export const SAVE_FAILURE = {
  status: "failed",
  message: "바뀐 내용을 저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
} as const;
