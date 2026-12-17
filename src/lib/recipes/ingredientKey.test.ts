import { describe, expect, it } from "vitest";
import { recipeFile } from "../../data/recipeFile";
import { toIngredientKey } from "./ingredientKey";
import { SEASONINGS, SUBSTITUTES, SYNONYMS } from "./ingredientTables";

describe("toIngredientKey", () => {
  it.each([
    ["계란", "달걀"],
    ["다진 쇠고기", "소고기"],
    ["쇠고기갈은것", "소고기"],
    ["칵테일새우", "새우"],
    ["파", "대파"],
    ["송송 썬 붉은 고추", "홍고추"],
    ["저염간장", "간장"],
    ["황태(채)", "황태"],
    ["돼지고기(삼겹살)", "삼겹살"],
    ["표고버섯(마른것)", "건표고버섯"],
    ["닭고기(가슴살)", "닭가슴살"],
    ["2가지색 미니파프리카", "파프리카"],
    ["간 양파", "양파"],
    ["인스턴트 드라이 이스트", "드라이이스트"],
  ])("%s → %s", (name, key) => {
    expect(toIngredientKey(name)).toBe(key);
  });

  it.each([
    ["순두부", "두부"],
    ["땅콩", "콩"],
    ["열무", "무"],
    ["콩나물", "물"],
    ["양파", "파"],
    ["방울토마토", "토마토"],
    ["건표고버섯", "표고버섯"],
    ["삼겹살", "돼지고기"],
    ["미니양배추", "양배추"],
    ["생크림", "크림"],
    ["건새우", "새우"],
  ])("다른 재료는 합치지 않는다: %s ≠ %s", (a, b) => {
    expect(toIngredientKey(a)).not.toBe(toIngredientKey(b));
  });

  it.each(["", "  ", "다진", "다진 것", "(약간)"])("재료가 없는 말은 빈 문자열: %j", (name) => {
    expect(toIngredientKey(name)).toBe("");
  });

  it("간장의 '간', 생강의 '생'처럼 이름의 일부는 떼지 않는다", () => {
    expect(toIngredientKey("간장")).toBe("간장");
    expect(toIngredientKey("생강")).toBe("생강");
    expect(toIngredientKey("멸치중간것")).toBe("멸치");
  });

  it("모든 레시피의 재료가 빈 이름이 되지 않고, 표준명을 다시 바꿔도 그대로다", () => {
    const names = recipeFile.recipes.flatMap((recipe) => recipe.ingredients.map(({ name }) => name));
    const wrong = [...new Set(names)].filter((name) => {
      const key = toIngredientKey(name);
      return !key || toIngredientKey(key) !== key;
    });
    expect(wrong).toEqual([]);
  });
});

describe("재료 표", () => {
  it("동의어는 모두 자기 표준명으로 바뀌고, 두 곳에 겹쳐 있지 않다", () => {
    const wrong = Object.entries(SYNONYMS).flatMap(([key, names]) =>
      [key, ...names].filter((name) => toIngredientKey(name) !== key),
    );
    expect(wrong).toEqual([]);
  });

  it("양념과 대체 재료는 표준명으로 적혀 있다", () => {
    const substitutes = Object.entries(SUBSTITUTES).flatMap(([need, uses]) => [
      need,
      ...uses.map(({ key }) => key),
    ]);
    const wrong = [...SEASONINGS, ...substitutes].filter((name) => toIngredientKey(name) !== name);
    expect(wrong).toEqual([]);
  });
});
