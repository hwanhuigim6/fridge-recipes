/**
 * 레시피 사진의 크기를 재서 저장한다. 사진은 저장하지 않는다.
 *   npm run recipes:photos
 *
 * 레시피 API는 사진의 크기를 알려 주지 않아, 줄여서 보여 줄 무거운 사진을 여기서 찾는다.
 */
import { measurePhoto } from "../src/lib/foodsafety/measurePhoto";
import { listPhotoUrls, type PhotoSizes } from "../src/lib/recipes/photos";
import { toRecipe } from "../src/lib/recipes/toRecipe";
import { PHOTO_SIZE_FILE, readRaw, replaceFile } from "./paths";

/** 공공 서버에 부담을 주지 않도록 한 번에 네 장씩만 묻는다. */
const WORKER_COUNT = 4;
const PROGRESS_STEP = 1000;

async function measureAll(urls: string[]): Promise<PhotoSizes> {
  const sizes: PhotoSizes = {};
  const waiting = urls.values();
  let count = 0;

  async function work() {
    for (const url of waiting) {
      sizes[url] = await measurePhoto(url);
      count += 1;
      if (count % PROGRESS_STEP === 0) console.log(`${count} / ${urls.length}`);
    }
  }
  await Promise.all(Array.from({ length: WORKER_COUNT }, work));
  return sizes;
}

async function main() {
  const recipes = readRaw().rows.map((row) => toRecipe(row).recipe);
  const urls = [...new Set(recipes.flatMap(listPhotoUrls))];
  const sizes = await measureAll(urls);
  replaceFile(PHOTO_SIZE_FILE, JSON.stringify(sizes));
  console.log(`사진 ${urls.length}장의 크기를 ${PHOTO_SIZE_FILE}에 저장했습니다.`);
}

main().catch((error: Error) => {
  console.error(
    `재지 못했습니다. 기존 파일은 그대로입니다. 잠시 뒤 다시 실행해 주세요.\n원인: ${error.message}`,
  );
  // 다른 작업이 남은 사진을 계속 묻지 않도록 바로 끝낸다.
  process.exit(1);
});
