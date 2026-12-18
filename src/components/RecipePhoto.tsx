"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/lib/recipes/types";

type Props = {
  photo: Photo | null;
  alt: string;
  /** 화면에서 차지하는 너비. 무거운 사진을 이 크기에 맞게 줄인다. 예: "96px" */
  sizes: string;
  className?: string;
  /** 화면을 열자마자 보이는 큰 사진은 "eager". 나머지는 가까이 스크롤했을 때 받는다. */
  loading?: "eager" | "lazy";
};

type Source = "shrunk" | "original" | "none";

/** 사진이 없거나 식품안전나라 서버에서 받지 못하면 빈 그림 대신 안내를 보여 준다. */
export function RecipePhoto({ photo, alt, sizes, className = "", loading = "lazy" }: Props) {
  const [source, setSource] = useState<Source>(photo?.isHeavy ? "shrunk" : "original");

  return (
    <div className={`relative overflow-hidden bg-line ${className}`}>
      {photo && source !== "none" ? (
        <Image
          key={source}
          src={photo.url}
          alt={alt}
          fill
          sizes={sizes}
          // 가벼운 사진은 원본 주소 그대로 받아, 한 달에 쓸 수 있는 사진 변환 횟수를 아낀다.
          unoptimized={source === "original"}
          loading={loading}
          className="object-cover"
          // 줄이지 못하면(변환 횟수를 다 썼거나 시간이 너무 걸림) 늦더라도 원본을 보여 준다.
          onError={() => setSource(source === "shrunk" ? "original" : "none")}
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-sm text-muted">
          사진 없음
        </span>
      )}
    </div>
  );
}
