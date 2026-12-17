import { describe, expect, it } from "vitest";
import { readFinderState, toFinderQuery, type FinderState } from "./finderState";

const read = (query: string) => readFinderState(new URLSearchParams(query));

describe("레시피 찾기 주소", () => {
  it("아무것도 없으면 재료로 찾기, 기본 양념 빼기", () => {
    expect(read("")).toEqual({
      searchBy: "ingredients",
      ingredients: [],
      focusId: null,
      excludeSeasonings: true,
      category: null,
      nameQuery: "",
    });
    expect(toFinderQuery(read(""))).toBe("");
  });

  it("고른 것을 주소에 적었다가 읽으면 그대로다", () => {
    const state: FinderState = {
      searchBy: "name",
      ingredients: ["두부", "다진 쇠고기"],
      focusId: "item-1",
      excludeSeasonings: false,
      category: "국&찌개",
      nameQuery: "된장 & 국",
    };
    expect(read(toFinderQuery(state))).toEqual(state);
  });

  it("냉장고로 찾을 때는 재료 이름을 주소에 적지 않는다", () => {
    expect(toFinderQuery({ searchBy: "fridge", excludeSeasonings: true })).toBe("by=fridge");
    expect(toFinderQuery({ searchBy: "fridge", focusId: "item-1" })).toBe("by=fridge&use=item-1");
    expect(read("by=fridge").searchBy).toBe("fridge");
  });

  it("손으로 고친 주소에서 중복과 빈 재료를 거른다", () => {
    expect(read("have=두부,,계란,달걀,다진,").ingredients).toEqual(["두부", "계란"]);
  });

  it("모르는 값은 처음 상태로 본다", () => {
    expect(read("by=x&seasoning=x")).toMatchObject({
      searchBy: "ingredients",
      excludeSeasonings: true,
    });
  });
});
