import type { Recipe, RecipeSummary } from "./types";

/** 목록과 추천에 필요한 값만 남긴다. 만드는 법까지 브라우저로 보내면 파일이 다섯 배쯤 커진다. */
export function toSummary({ id, name, category, image, nutrition, needs }: Recipe): RecipeSummary {
  return { id, name, category, image: image.small, kcal: nutrition.kcal, needs };
}
