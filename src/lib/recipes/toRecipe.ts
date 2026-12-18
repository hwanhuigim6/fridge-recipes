import type { RawRecipe } from "../foodsafety/collectRecipes";
import { ingredientFixes } from "./ingredientFixes";
import { toIngredientKey } from "./ingredientKey";
import { SEASONINGS } from "./ingredientTables";
import { parseIngredients } from "./parseIngredients";
import { toPhoto, type PhotoSizes } from "./photos";
import type { Ingredient, Need, Nutrition, Recipe } from "./types";

const STEP_COUNT = 20;

export function toRecipe(
  raw: RawRecipe,
  photoSizes: PhotoSizes = {},
): { recipe: Recipe; problems: string[] } {
  const id = Number(raw.RCP_SEQ);
  const rawIngredients = raw.RCP_PARTS_DTLS ?? "";
  const fixed = applyFixes(id, rawIngredients);
  const parsed = parseIngredients(fixed.text);
  const ingredients = parsed.ingredients.map((ingredient) => ({
    ...ingredient,
    key: toIngredientKey(ingredient.name),
  }));

  const recipe: Recipe = {
    id,
    name: raw.RCP_NM.trim(),
    category: raw.RCP_PAT2?.trim() ?? "",
    method: raw.RCP_WAY2?.trim() ?? "",
    nutrition: toNutrition(raw),
    image: {
      small: toPhoto(raw.ATT_FILE_NO_MAIN, photoSizes),
      large: toPhoto(raw.ATT_FILE_NO_MK, photoSizes),
    },
    ingredients,
    needs: toNeeds(ingredients),
    rawIngredients,
    steps: toSteps(raw, photoSizes),
    tip: cleanTip(raw.RCP_NA_TIP ?? ""),
  };
  return { recipe, problems: [...fixed.problems, ...parsed.problems] };
}

function toNeeds(ingredients: Ingredient[]): Need[] {
  const keys = new Set(ingredients.map(({ key }) => key).filter(Boolean));
  return [...keys].map((key) => ({ key, isSeasoning: SEASONINGS.has(key) }));
}

function applyFixes(id: number, text: string): { text: string; problems: string[] } {
  const problems: string[] = [];
  for (const [find, replace] of ingredientFixes[id] ?? []) {
    if (!text.includes(find)) problems.push(`보정표가 맞지 않음: "${find}"`);
    text = text.replace(find, replace);
  }
  return { text, problems };
}

function toSteps(raw: RawRecipe, photoSizes: PhotoSizes): Recipe["steps"] {
  return Array.from({ length: STEP_COUNT }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return {
      text: cleanStep(raw[`MANUAL${number}`] ?? ""),
      image: toPhoto(raw[`MANUAL_IMG${number}`], photoSizes),
    };
  }).filter((step) => step.text);
}

/** "1. 새우를 데쳐 건진다.a" → "새우를 데쳐 건진다." (원문 번호는 빠진 번호가 있어 쓰지 않는다) */
function cleanStep(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\d+\.\s*/, "")
    .replace(/([.!?)])\s*[a-z]$/, "$1");
}

function cleanTip(text: string): string | null {
  return text.replace(/\s*<br\s*\/?>\s*/gi, "\n").trim() || null;
}

function toNutrition(raw: RawRecipe): Nutrition {
  const nutrition = {
    kcal: toNumber(raw.INFO_ENG),
    carb: toNumber(raw.INFO_CAR),
    protein: toNumber(raw.INFO_PRO),
    fat: toNumber(raw.INFO_FAT),
    sodium: toNumber(raw.INFO_NA),
  };
  // 1057번처럼 모든 값이 0이면 0이 아니라 적지 않은 것이다.
  const isNotRecorded = Object.values(nutrition).every((value) => !value);
  return isNotRecorded
    ? { kcal: null, carb: null, protein: null, fat: null, sodium: null }
    : nutrition;
}

function toNumber(text: string | undefined): number | null {
  // 빈 문자열을 Number()에 넣으면 0이 되어 "모름"이 "0"으로 보인다.
  if (!text?.trim()) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}
