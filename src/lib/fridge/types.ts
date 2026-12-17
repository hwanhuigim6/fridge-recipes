/** use_by: 소비기한(지나면 먹으면 안 됨), sell_by: 유통기한 */
export type ExpiryKind = "use_by" | "sell_by";

export type FridgeItem = {
  id: string;
  name: string;
  /** "2026-12-19". 적지 않았으면 null */
  expiresOn: string | null;
  expiryKind: ExpiryKind;
  memo: string;
};

export type FridgeItemInput = Omit<FridgeItem, "id">;

export type Fridge =
  | { status: "signedOut" }
  // 불러오지 못한 것을 "비어 있음"으로 보여 주면 사실과 다르다.
  | { status: "failed" }
  | { status: "loaded"; items: FridgeItem[]; today: string };
