/**
 * 식품안전나라에서 레시피를 받아 원본 그대로 저장한다.
 *   npm run recipes:fetch              전체 (인증키 필요)
 *   npm run recipes:fetch -- --sample  형식 확인용 5건 (인증키 필요 없음)
 *
 * 재료 나누기 규칙은 여러 번 고치게 되므로, 받기와 정리하기(build-recipes.ts)를 나눴다.
 */
import { existsSync } from "node:fs";
import { collectAllRecipes, collectSampleRecipes } from "../src/lib/foodsafety/collectRecipes";
import { RAW_FILE, RAW_SAMPLE_FILE, replaceFile } from "./paths";

const ENV_FILE = ".env.local";
const isSample = process.argv.includes("--sample");

function readApiKey(): string {
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  const key = process.env.FOODSAFETY_API_KEY?.trim();
  if (!key) {
    throw new Error(`${ENV_FILE} 파일의 FOODSAFETY_API_KEY= 뒤에 인증키를 적고 저장해 주세요.`);
  }
  return key;
}

function todayInKorea(): string {
  // en-CA 형식이 YYYY-MM-DD다.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

async function main() {
  const rows = isSample ? await collectSampleRecipes() : await collectAllRecipes(readApiKey());
  const file = isSample ? RAW_SAMPLE_FILE : RAW_FILE;
  replaceFile(file, JSON.stringify({ collectedOn: todayInKorea(), rows }));
  console.log(`레시피 ${rows.length}건을 ${file}에 저장했습니다.`);
}

main().catch((error: Error) => {
  // 오류 객체를 통째로 찍으면 인증키가 든 주소가 나올 수 있어 메시지만 출력한다.
  console.error(`받지 못했습니다. 기존 파일은 그대로입니다.\n원인: ${error.message}`);
  process.exitCode = 1;
});
