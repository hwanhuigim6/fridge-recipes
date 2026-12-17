import { describe, expect, it } from "vitest";
import { toIngredientKey } from "../recipes/ingredientKey";
import { getExpiryGuide } from "./expiryGuide";
import { DEFAULT_DISPOSAL, DISPOSAL_RULES, REUSE_IDEAS } from "./expiryGuideTables";

describe("기한이 지난 재료 안내", () => {
  it("활용법이 있는 재료는 활용법과 버리는 방법을 함께 알려 준다", () => {
    const { reuse, disposal } = getExpiryGuide("우유");
    expect(reuse?.title).toBe("가죽 가방과 신발 닦기");
    expect(disposal.how).toContain("키친타월에 흡수");
  });

  it("표기가 달라도 같은 재료로 찾는다", () => {
    expect(getExpiryGuide("흰 우유")).toEqual(getExpiryGuide("우유"));
    expect(getExpiryGuide("현미식초").reuse).toBe(getExpiryGuide("식초").reuse);
    expect(getExpiryGuide("계란").disposal.how).toContain("껍데기는 일반 쓰레기");
  });

  it("활용법이 없는 재료는 버리는 방법만 알려 준다", () => {
    expect(getExpiryGuide("두부")).toEqual({ reuse: null, disposal: DEFAULT_DISPOSAL });
    expect(getExpiryGuide("엄마표 반찬")).toEqual({ reuse: null, disposal: DEFAULT_DISPOSAL });
  });

  it("이름이 비슷해도 다른 재료의 활용법은 보여 주지 않는다", () => {
    expect(getExpiryGuide("초코우유").reuse).toBeNull();
    expect(getExpiryGuide("튀김가루").reuse).toBeNull();
  });
});

describe.each([
  ["활용법", REUSE_IDEAS],
  ["버리는 방법", DISPOSAL_RULES],
])("%s 표", (_, rules) => {
  const names = rules.flatMap((rule) => rule.names);

  it("이름이 모두 표준명이다", () => {
    expect(names.map(toIngredientKey)).toEqual(names);
  });

  it("같은 재료가 두 번 나오지 않는다", () => {
    expect(new Set(names).size).toBe(names.length);
  });
});
