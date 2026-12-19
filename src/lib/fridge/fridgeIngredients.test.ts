import { describe, expect, it } from "vitest";
import {
  findFocusedIngredient,
  hasUsableIngredient,
  listFridgeIngredients,
  listPassedNames,
} from "./fridgeIngredients";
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

describe("쓸 수 있는 재료가 있는지", () => {
  const check = (...items: FridgeItem[]) =>
    hasUsableIngredient(listFridgeIngredients(items, TODAY, {}));

  it("소비기한이 지난 재료뿐이거나 냉장고가 비었으면 없다", () => {
    expect(check(item("1", "두부", passedUseBy), item("2", "콩나물", passedUseBy))).toBe(false);
    expect(check()).toBe(false);
  });

  it("꺼져 있어도 직접 켤 수 있는 재료가 있으면 있다", () => {
    expect(check(item("1", "두부", passedUseBy), item("2", "우유", passedSellBy))).toBe(true);
  });
});

describe("한 재료를 넣은 요리만 보기", () => {
  const items = [
    item("1", "계란", passedSellBy),
    item("2", "달걀", { expiresOn: "2026-12-20" }),
    item("3", "우유", passedSellBy),
  ];
  const focus = (id: string | null, choices = {}) =>
    findFocusedIngredient(items, listFridgeIngredients(items, TODAY, choices), id)?.name;

  it("같은 재료가 여러 개면 목록에 남은 것으로 찾는다", () => {
    expect(focus("1")).toBe("달걀");
  });

  it("꺼져 있는 재료는 고르지 않은 것으로 본다", () => {
    expect(focus("3")).toBeUndefined();
    expect(focus("3", { "3": true })).toBe("우유");
  });

  it("고르지 않았거나 이미 뺀 재료면 전체를 본다", () => {
    expect(focus(null)).toBeUndefined();
    expect(focus("없는 id")).toBeUndefined();
  });
});

describe("레시피에서 빼고 계산한 이유", () => {
  const items = [
    item("1", "새우", passedSellBy),
    item("2", "생크림", passedUseBy),
    item("3", "감자"),
    item("4", "우유", passedUseBy),
  ];
  const passed = (choices = {}) =>
    listPassedNames(listFridgeIngredients(items, TODAY, choices), ["새우", "생크림", "감자"]);

  it("기한이 지나서 뺀 재료 중 이 요리에 필요한 것만 알려 준다", () => {
    expect(passed()).toEqual(["새우", "생크림"]);
  });

  it("유통기한이 지났어도 직접 켠 재료와, 기한이 남았는데 직접 끈 재료는 들어가지 않는다", () => {
    expect(passed({ "1": true, "3": false })).toEqual(["생크림"]);
  });
});
