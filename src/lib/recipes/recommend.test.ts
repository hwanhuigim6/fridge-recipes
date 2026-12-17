import { describe, expect, it } from "vitest";
import { recipeFile } from "../../data/recipeFile";
import { toIngredientKey } from "./ingredientKey";
import { SEASONINGS, WATER } from "./ingredientTables";
import { matchRecipe, recommend, toOwnedKeys } from "./recommend";

const withSeasonings = { excludeSeasonings: false };
const withoutSeasonings = { excludeSeasonings: true };

function recipe(name: string, ...keys: string[]) {
  return { name, needs: keys.map((key) => ({ key, isSeasoning: SEASONINGS.has(key) })) };
}

function matchOf(owned: string[], needed: string[], options = withSeasonings) {
  return matchRecipe(recipe("요리", ...needed).needs, toOwnedKeys(owned), options);
}

describe("matchRecipe", () => {
  it("같은 재료가 여러 개여도 한 종류로 센다", () => {
    expect(matchOf(["두부", "두부"], ["두부", "달걀"])).toEqual({
      have: ["두부"],
      missing: [{ key: "달걀", substitute: null }],
      rate: 0.5,
    });
  });

  it("계란과 달걀을 모두 골라도 100%를 넘지 않는다", () => {
    expect(matchOf(["계란", "달걀"], ["달걀"])?.rate).toBe(1);
  });

  it("대신 쓸 재료는 알려 주기만 하고 일치율에 넣지 않는다", () => {
    const match = matchOf(["두부", "달걀"], ["순두부", "달걀"]);
    expect(match?.rate).toBe(0.5);
    expect(match?.missing).toMatchObject([{ key: "순두부", substitute: { key: "두부" } }]);
  });

  it.each([
    ["콩", "땅콩"],
    ["무", "열무"],
    ["물", "콩나물"],
    ["파", "양파"],
    ["두부", "달걀"],
  ])("%s로 %s을(를) 대신할 수 있다고 하지 않는다", (owned, needed) => {
    expect(matchOf([owned], [needed])).toEqual({
      have: [],
      missing: [{ key: needed, substitute: null }],
      rate: 0,
    });
  });

  it("기본 양념을 빼면 가진 것과 필요한 것 양쪽에서 뺀다", () => {
    const owned = ["소금", "두부"];
    const needed = ["소금", "간장", "두부", "달걀"];
    expect(matchOf(owned, needed)?.rate).toBe(0.5);
    expect(matchOf(owned, needed, withoutSeasonings)).toMatchObject({ have: ["두부"], rate: 0.5 });
  });

  it("물은 누구나 있으므로 양념을 셀 때도 세지 않는다", () => {
    expect(matchOf(["두부"], ["두부", "물"])).toEqual({ have: ["두부"], missing: [], rate: 1 });
    expect(matchOf(["물"], ["물", "소금"])).toMatchObject({ have: [], rate: 0 });
  });

  it("양념을 빼면 남는 재료가 없는 레시피는 계산하지 않는다", () => {
    expect(matchOf(["소금"], ["소금", "물"], withoutSeasonings)).toBeNull();
  });
});

describe("recommend", () => {
  it("일치율 높은 순, 부족한 재료 적은 순, 이름 순으로 보여 준다", () => {
    const recipes = [
      recipe("다", "두부", "감자"),
      recipe("나", "두부", "감자"),
      recipe("가", "두부", "달걀", "감자", "오이"),
      recipe("라", "두부"),
      recipe("마", "감자"),
    ];
    const result = recommend(recipes, ["두부", "계란"], withSeasonings);
    expect(result.status === "found" && result.items.map((item) => item.recipe.name)).toEqual([
      "라",
      "나",
      "다",
      "가",
    ]);
  });

  it.each([
    [[], withSeasonings],
    [["다진", " "], withSeasonings],
    [["소금"], withoutSeasonings],
  ])("고른 재료가 없으면 재료를 고르게 한다: %j", (owned, options) => {
    expect(recommend([recipe("가", "소금", "두부")], owned, options)).toEqual({
      status: "noIngredients",
    });
  });

  it("재료는 골랐지만 맞는 레시피가 없는 경우를 구별한다", () => {
    expect(recommend([recipe("가", "두부")], ["오이"], withSeasonings)).toEqual({
      status: "noMatch",
    });
  });
});

describe("전체 레시피", () => {
  it("저장된 표준명이 지금의 재료 표와 같다 (다르면 npm run recipes:build)", () => {
    const stale = recipeFile.recipes.filter(({ ingredients, needs }) => {
      const keys = new Set(ingredients.map(({ name }) => toIngredientKey(name)));
      const isKeyStale = ingredients.some(({ name, key }) => key !== toIngredientKey(name));
      const isNeedStale =
        needs.length !== keys.size ||
        needs.some((need) => !keys.has(need.key) || need.isSeasoning !== SEASONINGS.has(need.key));
      return isKeyStale || isNeedStale;
    });
    expect(stale.map(({ id }) => id)).toEqual([]);
  });

  it.each([withSeasonings, withoutSeasonings])(
    "목록의 일치율과 재료 줄마다 표시할 있음/없음이 맞는다: %j",
    (options) => {
      const names = ["계란", "두부", "양파", "파", "당근", "애호박"];
      const owned = toOwnedKeys(names);
      const result = recommend(recipeFile.recipes, names, options);
      if (result.status !== "found") throw new Error("추천이 있어야 한다");

      const wrong = result.items.filter(({ recipe: { ingredients }, match }) => {
        const lines = ingredients.filter(
          ({ key }) => key !== WATER && !(options.excludeSeasonings && SEASONINGS.has(key)),
        );
        const have = new Set(lines.filter(({ key }) => owned.has(key)).map(({ key }) => key));
        const all = new Set(lines.map(({ key }) => key));
        return have.size !== match.have.length || all.size - have.size !== match.missing.length;
      });
      expect(wrong).toEqual([]);
    },
  );
});
