import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const RAW_FILE = "data/recipes.raw.json";
export const RAW_SAMPLE_FILE = "data/recipes.raw.sample.json";
export const REPORT_FILE = "data/ingredient-report.md";
export const RECIPE_FILE = "src/data/recipes.json";
export const SUMMARY_FILE = "src/data/recipeSummaries.json";

/** 원본 응답과 받은 날을 함께 저장한 파일의 형식 */
export type RawFile<Row> = { collectedOn: string; rows: Row[] };

/** 쓰다가 멈춰도 기존 파일이 깨지지 않게, 임시 파일에 다 쓴 뒤 바꾼다. */
export function replaceFile(path: string, content: string) {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.tmp`;
  writeFileSync(temporary, content);
  renameSync(temporary, path);
}
