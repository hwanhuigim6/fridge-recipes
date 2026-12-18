/**
 * 받아 둔 원본을 앱이 읽는 JSON으로 정리하고, 사람이 확인할 보고서를 만든다.
 *   npm run recipes:build              전체
 *   npm run recipes:build -- --sample  형식 확인용 5건
 */
import { existsSync, readFileSync } from "node:fs";
import { listPhotoUrls, type PhotoSizes } from "../src/lib/recipes/photos";
import { toRecipe } from "../src/lib/recipes/toRecipe";
import { toSummary } from "../src/lib/recipes/toSummary";
import type { Recipe, RecipeFile } from "../src/lib/recipes/types";
import {
  PHOTO_SIZE_FILE,
  RAW_FILE,
  RAW_SAMPLE_FILE,
  RECIPE_FILE,
  REPORT_FILE,
  SUMMARY_FILE,
  readRaw,
  replaceFile,
} from "./paths";

const COMPARE_COUNT = 30;
const isSample = process.argv.includes("--sample");

type Converted = ReturnType<typeof toRecipe>;

/** 샘플은 형식만 확인하므로 사진 크기가 없어도 된다. */
function readPhotoSizes(): PhotoSizes {
  if (!existsSync(PHOTO_SIZE_FILE)) return {};
  return JSON.parse(readFileSync(PHOTO_SIZE_FILE, "utf8"));
}

function assertAllMeasured(recipes: Recipe[], sizes: PhotoSizes) {
  const unknown = recipes.flatMap(listPhotoUrls).filter((url) => !(url in sizes));
  if (isSample || unknown.length === 0) return;
  throw new Error(
    `크기를 모르는 사진이 ${unknown.length}장 있습니다. 먼저 recipes:photos를 실행해 주세요.`,
  );
}

function assertNotReplacingFullData(newCount: number) {
  if (!isSample || !existsSync(RECIPE_FILE)) return;
  const current: RecipeFile = JSON.parse(readFileSync(RECIPE_FILE, "utf8"));
  if (current.recipes.length > newCount) {
    throw new Error("전체 레시피가 이미 있어 샘플로 바꾸지 않았습니다.");
  }
}

function pickRandom<T>(items: T[], count: number): T[] {
  return items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, count)
    .map(({ item }) => item);
}

function describeIngredients(recipe: Recipe): string {
  return recipe.ingredients
    .map(({ group, name, note, amount }) => {
      const detail = [note, amount].filter(Boolean).join(", ");
      return `- ${group ? `[${group}] ` : ""}**${name}**${detail ? ` — ${detail}` : ""}`;
    })
    .join("\n");
}

function describe({ recipe, problems }: Converted): string {
  const reasons = problems.map((problem) => `> ${problem}`).join("\n");
  return [
    `### ${recipe.id}. ${recipe.name}`,
    reasons,
    "```text\n" + recipe.rawIngredients + "\n```",
    describeIngredients(recipe),
  ]
    .filter(Boolean)
    .join("\n\n");
}

function buildReport(converted: Converted[]): string {
  const suspicious = converted.filter(({ problems }) => problems.length > 0);
  const clean = converted.filter(({ problems }) => problems.length === 0);
  return [
    "# 재료 나누기 확인",
    `레시피 ${converted.length}건 중 확인이 필요한 것 ${suspicious.length}건`,
    `## 문제를 찾지 못한 것 중 무작위 ${Math.min(COMPARE_COUNT, clean.length)}건 (원문과 대조)`,
    ...pickRandom(clean, COMPARE_COUNT).map(describe),
    "## 확인이 필요한 것",
    ...suspicious.map(describe),
  ].join("\n\n");
}

function main() {
  const { collectedOn, rows } = readRaw(isSample ? RAW_SAMPLE_FILE : RAW_FILE);
  const photoSizes = readPhotoSizes();
  assertNotReplacingFullData(rows.length);

  const converted = rows
    .map((row) => toRecipe(row, photoSizes))
    .sort((a, b) => a.recipe.id - b.recipe.id);
  // 재료를 하나도 읽지 못한 레시피는 일치율을 낼 수 없어 앱에 넣지 않는다.
  const usable = converted.filter(({ recipe }) => recipe.ingredients.length > 0);
  const file: RecipeFile = { collectedOn, recipes: usable.map(({ recipe }) => recipe) };
  assertAllMeasured(file.recipes, photoSizes);

  replaceFile(RECIPE_FILE, JSON.stringify(file));
  replaceFile(SUMMARY_FILE, JSON.stringify(file.recipes.map(toSummary)));
  replaceFile(REPORT_FILE, buildReport(converted));

  const suspicious = converted.filter(({ problems }) => problems.length > 0).length;
  console.log(`레시피 ${usable.length}건을 ${RECIPE_FILE}에 저장했습니다.`);
  if (usable.length < converted.length) {
    console.log(`재료를 읽지 못해 뺀 레시피: ${converted.length - usable.length}건`);
  }
  console.log(`재료 나누기를 확인할 레시피: ${suspicious}건 → ${REPORT_FILE}`);
}

try {
  main();
} catch (error) {
  console.error(`정리하지 못했습니다. 기존 파일은 그대로입니다.\n원인: ${(error as Error).message}`);
  process.exitCode = 1;
}
