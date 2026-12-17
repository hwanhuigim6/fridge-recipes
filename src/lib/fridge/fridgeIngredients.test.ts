import { describe, expect, it } from "vitest";
import { listFridgeIngredients } from "./fridgeIngredients";
import type { FridgeItem } from "./types";

const TODAY = "2026-12-17";

function item(id: string, name: string, rest: Partial<FridgeItem> = {}): FridgeItem {
  return { id, name, expiresOn: null, expiryKind: "use_by", memo: "", ...rest };
}

const passedUseBy = { expiresOn: "2026-12-16" } as const;
const passedSellBy = { expiresOn: "2026-12-16", expiryKind: "sell_by" } as const;

describe("추천에 쓸 냉장고 재료", () => {
  it("기한이 남았거나 없는 재료는 켜져 있다", () => {
    const items = [item("1", "두부", { expiresOn: TODAY }), item("2", "감자")];
    expect(listFridgeIngredients(items, TODAY, {})).toMatchObject([
      { name: "두부", isOn: true, warning: null },
      { name: "감자", isOn: true, warning: null },
    ]);
  });

  it("유통기한이 지난 재료는 꺼져 있고, 직접 켜면 쓴다", () => {
    const items = [item("1", "두부", passedSellBy)];
    expect(listFridgeIngredients(items, TODAY, {})).toMatchObject([
      { isOn: false, canUse: true, warning: "유통기한 1일 지남" },
    ]);
    expect(listFridgeIngredients(items, TODAY, { "1": true })[0].isOn).toBe(true);
  });

  it("소비기한이 지난 재료는 켤 수 없다", () => {
    const items = [item("1", "두부", passedUseBy)];
    expect(listFridgeIngredients(items, TODAY, { "1": true })).toMatchObject([
      { isOn: false, canUse: false, warning: "소비기한 1일 지남" },
    ]);
  });

  it("같은 재료 중 하나라도 기한이 남았으면 그것을 쓴다", () => {
    const items = [
      item("1", "계란", passedUseBy),
      item("2", "달걀", passedSellBy),
      item("3", "달걀", { expiresOn: "2026-12-20" }),
    ];
    expect(listFridgeIngredients(items, TODAY, {})).toMatchObject([{ id: "3", isOn: true }]);
  });

  it("소비기한이 지난 것과 유통기한이 지난 것뿐이면, 켤 수 있는 쪽을 남긴다", () => {
    const items = [item("1", "두부", passedUseBy), item("2", "두부", passedSellBy)];
    expect(listFridgeIngredients(items, TODAY, {})).toMatchObject([
      { id: "2", isOn: false, canUse: true },
    ]);
  });

  it("직접 끈 재료는 꺼진 채로 있다", () => {
    expect(listFridgeIngredients([item("1", "감자")], TODAY, { "1": false })[0].isOn).toBe(false);
  });
});
