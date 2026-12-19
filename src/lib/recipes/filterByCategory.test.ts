import { describe, expect, it } from "vitest";
import { filterByCategory } from "./filterByCategory";

const recipes = [
  { name: "된장국", category: "국&찌개" },
  { name: "감자전", category: "반찬" },
];

describe("filterByCategory", () => {
  it("고른 종류의 요리만 남긴다", () => {
    expect(filterByCategory(recipes, "국&찌개")).toEqual([recipes[0]]);
  });

  it("고르지 않았으면 전체", () => {
    expect(filterByCategory(recipes, null)).toEqual(recipes);
  });

  it.each(["국", "없는종류"])("주소에 없는 종류(%s)가 적혀 있으면 전체", (category) => {
    expect(filterByCategory(recipes, category)).toEqual(recipes);
  });
});
