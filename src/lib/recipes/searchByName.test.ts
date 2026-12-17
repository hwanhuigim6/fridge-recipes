import { describe, expect, it } from "vitest";
import { searchByName } from "./searchByName";

const recipes = ["두부 된장국", "된장 찌개", "된장국수", "감자전"].map((name) => ({ name }));
const search = (query: string) => searchByName(recipes, query).map(({ name }) => name);

describe("searchByName", () => {
  it("띄어쓰기와 관계없이 찾고, 검색어로 시작하는 것을 먼저 보여 준다", () => {
    expect(search("된장 국")).toEqual(["된장국수", "두부 된장국"]);
  });

  it("검색어가 비어 있으면 전체", () => {
    expect(search("  ")).toHaveLength(4);
  });

  it("없으면 빈 목록", () => {
    expect(search("피자")).toEqual([]);
  });
});
