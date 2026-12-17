"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string | null;
  alt: string;
  className?: string;
  /** 화면을 열자마자 보이는 큰 사진은 "eager". 나머지는 가까이 스크롤했을 때 받는다. */
  loading?: "eager" | "lazy";
};

/** 사진이 없거나 식품안전나라 서버에서 받지 못하면 빈 그림 대신 안내를 보여 준다. */
export function RecipePhoto({ src, alt, className = "", loading = "lazy" }: Props) {
  const [hasFailed, setHasFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-line ${className}`}>
      {src && !hasFailed ? (
        <Image
          src={src}
          alt={alt}
          fill
          loading={loading}
          className="object-cover"
          onError={() => setHasFailed(true)}
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-sm text-muted">
          사진 없음
        </span>
      )}
    </div>
  );
}
