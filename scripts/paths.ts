import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { RawRecipe } from "../src/lib/foodsafety/collectRecipes";

export const RAW_FILE = "data/recipes.raw.json";
export const RAW_SAMPLE_FILE = "data/recipes.raw.sample.json";
export const PHOTO_SIZE_FILE = "data/photo-sizes.json";
export const REPORT_FILE = "data/ingredient-report.md";
export const RECIPE_FILE = "src/data/recipes.json";
export const SUMMARY_FILE = "src/data/recipeSummaries.json";

/** 원본 응답과 받은 날을 함께 저장한 파일의 형식 */
export type RawFile = { collectedOn: string; rows: RawRecipe[] };

export function readRaw(file = RAW_FILE): RawFile {
  if (!existsSync(file)) {
    throw new Error(`${file}이 없습니다. 먼저 recipes:fetch를 실행해 주세요.`);
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

/** 쓰다가 멈춰도 기존 파일이 깨지지 않게, 임시 파일에 다 쓴 뒤 바꾼다. */
export function replaceFile(path: string, content: string) {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.tmp`;
  writeFileSync(temporary, content);
  renameSync(temporary, path);
}
