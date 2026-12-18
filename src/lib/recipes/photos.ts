import type { Photo, Recipe } from "./types";

/**
 * 이보다 크면 줄여서 보여 준다. 96px로 보이는 목록 사진에 43MB짜리 카메라 원본도 있다.
 * 기준을 500KB로 낮추면 단계 사진만 2,700장이 넘어 Vercel의 무료 변환 횟수(월 5,000번)를 넘길 수 있다.
 */
const HEAVY_BYTES = 1024 * 1024;

/** 사진 주소별 크기(바이트). 주소에 파일이 없으면 null */
export type PhotoSizes = Record<string, number | null>;

export function toPhoto(url: string | undefined, sizes: PhotoSizes): Photo | null {
  // API는 http 주소를 주지만 같은 주소가 https로도 열린다.
  const https = url?.trim().replace(/^http:/, "https:");
  if (!https) return null;
  return { url: https, isHeavy: (sizes[https] ?? 0) > HEAVY_BYTES };
}

/**
 * 예전 레시피의 목록 사진은 큰 사진(..._1.png)을 320px로 줄인 작은판(..._2.png)이다.
 * 새 레시피는 목록 사진이 고화질 완성 사진이고, 큰 사진 칸에는 손질한 재료 사진이 많다.
 * 2026-12-18에 사진 2,004장의 픽셀 크기를 재고 새 레시피 282개를 눈으로 확인해 정했다.
 */
const OLD_THUMBNAIL = /\/uploadimg\/cook\/[^/]+_2\.png$/i;

/** 상세 화면 맨 위에 쓸 사진. 완성 요리가 보이는 사진을 고르되, 예전 작은판이면 같은 사진의 큰판을 쓴다. */
export function pickCoverPhoto({ small, large }: Recipe["image"]): Photo | null {
  if (!small) return large;
  if (large && OLD_THUMBNAIL.test(small.url)) return large;
  return small;
}

export function listPhotoUrls({ image, steps }: Recipe): string[] {
  return [image.small, image.large, ...steps.map((step) => step.image)]
    .filter((photo) => photo !== null)
    .map((photo) => photo.url);
}
