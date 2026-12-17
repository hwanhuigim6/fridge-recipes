/** 서버에 닿지 못했을 때. 저장됐는지 알 수 없으므로 "저장하지 못했다"고 하지 않는다. */
export const CONNECTION_FAILURE = {
  status: "failed",
  message: "서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.",
} as const;
