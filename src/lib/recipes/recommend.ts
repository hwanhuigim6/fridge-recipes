import { toIngredientKey } from "./ingredientKey";
import { SEASONINGS, SUBSTITUTES, WATER } from "./ingredientTables";
import type { Need, Recipe } from "./types";

type MissingIngredient = {
  key: string;
  /** 가진 재료 중 대신 쓸 수 있는 것. 없으면 null */
  substitute: { key: string; reason: string } | null;
};

export type RecipeMatch = {
  have: string[];
  missing: MissingIngredient[];
  /** 0~1. 가진 재료 종류 수 ÷ 필요한 재료 종류 수 */
  rate: number;
};

export type MatchOptions = { excludeSeasonings: boolean };

export type Recommendation<T> =
  | { status: "noIngredients" }
  | { status: "noMatch" }
  | { status: "found"; items: { recipe: T; match: RecipeMatch }[] };

export function toOwnedKeys(names: string[]): Set<string> {
  return new Set(names.map(toIngredientKey).filter(Boolean));
}

/** 목록과 상세가 함께 쓰는 계산. 셀 재료가 없는 레시피는 일치율을 낼 수 없어 null이다. */
export function matchRecipe(
  needs: Need[],
  owned: ReadonlySet<string>,
  { excludeSeasonings }: MatchOptions,
): RecipeMatch | null {
  const counted = needs.filter(
    ({ key, isSeasoning }) => key !== WATER && !(excludeSeasonings && isSeasoning),
  );
  if (counted.length === 0) return null;

  const have = counted.filter(({ key }) => owned.has(key)).map(({ key }) => key);
  const missing = counted
    .filter(({ key }) => !owned.has(key))
    .map(({ key }) => ({ key, substitute: findSubstitute(key, owned) }));
  return { have, missing, rate: have.length / counted.length };
}

export function recommend<T extends Pick<Recipe, "name" | "needs">>(
  recipes: T[],
  ownedNames: string[],
  options: MatchOptions,
): Recommendation<T> {
  const owned = toOwnedKeys(ownedNames);
  const hasCountedIngredient = [...owned].some(
    (key) => key !== WATER && !(options.excludeSeasonings && SEASONINGS.has(key)),
  );
  if (!hasCountedIngredient) return { status: "noIngredients" };

  const items = recipes
    .flatMap((recipe) => {
      const match = matchRecipe(recipe.needs, owned, options);
      return match && match.rate > 0 ? [{ recipe, match }] : [];
    })
    .sort(
      (a, b) =>
        b.match.rate - a.match.rate ||
        a.match.missing.length - b.match.missing.length ||
        a.recipe.name.localeCompare(b.recipe.name, "ko"),
    );
  return items.length > 0 ? { status: "found", items } : { status: "noMatch" };
}

function findSubstitute(key: string, owned: ReadonlySet<string>) {
  return SUBSTITUTES[key]?.find((substitute) => owned.has(substitute.key)) ?? null;
}
