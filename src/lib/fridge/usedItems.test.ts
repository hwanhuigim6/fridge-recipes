import { describe, expect, it } from "vitest";
import type { FridgeItem } from "./types";
import { findUsedItems } from "./usedItems";

function item(id: string, name: string, expiresOn: string | null = null): FridgeItem {
  return { id, name, expiresOn, expiryKind: "use_by", memo: "" };
}

const need = (key: string, isSeasoning = false) => ({ key, isSeasoning });
const ids = (items: FridgeItem[]) => items.map(({ id }) => id);

describe("요리에 쓴 냉장고 재료 찾기", () => {
  it("레시피에 들어가는 재료만 남기고, 부르는 이름이 달라도 찾는다", () => {
    const items = [item("1", "계란"), item("2", "감자"), item("3", "다진 마늘")];
    expect(ids(findUsedItems([need("달걀"), need("마늘"), need("양파")], items))).toEqual([
      "1",
      "3",
    ]);
  });

  it("이름이 같은 재료가 여러 개면 모두 보여 준다", () => {
    const items = [item("1", "두부", "2026-12-18"), item("2", "두부", "2026-12-25")];
    expect(ids(findUsedItems([need("두부")], items))).toEqual(["1", "2"]);
  });

  it("양념도 다 쓸 수 있으므로 보여 준다", () => {
    expect(ids(findUsedItems([need("간장", true)], [item("1", "간장")]))).toEqual(["1"]);
  });

  it("레시피의 재료가 없을 때만 대신 쓸 수 있는 재료를 보여 준다", () => {
    const needs = [need("순두부")];
    expect(ids(findUsedItems(needs, [item("1", "두부")]))).toEqual(["1"]);
    expect(ids(findUsedItems(needs, [item("1", "두부"), item("2", "순두부")]))).toEqual(["2"]);
  });

  it("쓴 재료가 없거나, 냉장고가 비었거나, 레시피에 셀 재료가 없으면 비어 있다", () => {
    expect(findUsedItems([need("두부")], [item("1", "감자")])).toEqual([]);
    expect(findUsedItems([need("두부")], [])).toEqual([]);
    expect(findUsedItems([need("물")], [item("1", "물")])).toEqual([]);
  });
});
