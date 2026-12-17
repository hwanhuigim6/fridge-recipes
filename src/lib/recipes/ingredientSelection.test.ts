import { describe, expect, it } from "vitest";
import { recipeSummaries } from "../../data/recipeSummaries";
import { toIngredientKey } from "./ingredientKey";
import {
  QUICK_INGREDIENTS,
  addIngredients,
  hasIngredient,
  listIngredientNames,
  removeIngredient,
} from "./ingredientSelection";

describe("addIngredients", () => {
  it("쉼표로 나눠 적으면 여러 개를 한 번에 더한다", () => {
    expect(addIngredients(["두부"], " 달걀,  양파 , ")).toEqual(["두부", "달걀", "양파"]);
  });

  it("이름이 달라도 같은 재료면 더하지 않는다", () => {
    expect(addIngredients(["달걀"], "계란, 달걀")).toEqual(["달걀"]);
  });

  it.each(["", "  ", "다진", ",,"])("재료가 아닌 말은 더하지 않는다: %j", (input) => {
    expect(addIngredients(["두부"], input)).toEqual(["두부"]);
  });

  it("적은 이름을 그대로 보여 준다", () => {
    expect(addIngredients([], "다진   쇠고기")).toEqual(["다진 쇠고기"]);
  });
});

describe("removeIngredient, hasIngredient", () => {
  it("다른 이름으로 골랐어도 같은 재료로 본다", () => {
    expect(hasIngredient(["계란"], "달걀")).toBe(true);
    expect(removeIngredient(["계란", "두부"], "달걀")).toEqual(["두부"]);
  });
});

describe("재료 목록", () => {
  it("빠르게 고르는 재료는 표준명이고 레시피 10개 이상에 나온다", () => {
    const wrong = QUICK_INGREDIENTS.filter((name) => {
      const count = recipeSummaries.filter(({ needs }) => needs.some(({ key }) => key === name));
      return toIngredientKey(name) !== name || count.length < 10;
    });
    expect(wrong).toEqual([]);
  });

  it("자주 나오는 순서이고 한 번만 나오는 재료는 뺀다", () => {
    const need = (key: string) => ({ key, isSeasoning: false });
    const recipes = [
      { needs: [need("두부"), need("달걀")] },
      { needs: [need("달걀"), need("두부")] },
      { needs: [need("달걀"), need("석류")] },
    ];
    expect(listIngredientNames(recipes)).toEqual(["달걀", "두부"]);
  });
});
