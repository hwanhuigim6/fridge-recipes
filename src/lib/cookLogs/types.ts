export type CookLog = {
  id: string;
  recipeId: number;
  /** "2026-12-18" */
  cookedOn: string;
  /** 1~5. 매기지 않았으면 null */
  rating: number | null;
  memo: string;
};

export type CookLogInput = Omit<CookLog, "id" | "recipeId">;

export type CookLogs =
  | { status: "signedOut" }
  // 불러오지 못한 것을 "기록 없음"으로 보여 주면 사실과 다르다.
  | { status: "failed" }
  | { status: "loaded"; logs: CookLog[]; today: string };
