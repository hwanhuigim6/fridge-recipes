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

export function listPhotoUrls({ image, steps }: Recipe): string[] {
  return [image.small, image.large, ...steps.map((step) => step.image)]
    .filter((photo) => photo !== null)
    .map((photo) => photo.url);
}
