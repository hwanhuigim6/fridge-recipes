import type { NextConfig } from "next";
import { readSupabaseConfig } from "./src/lib/supabase/config";

// 로그인 설정이 잘못되었으면 배포하기 전에 빌드를 멈춘다.
readSupabaseConfig(process.env);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 무거운 사진만 줄인다(RecipePhoto). 다른 사이트의 사진은 이 주소로 줄일 수 없게 막는다.
    remotePatterns: [
      new URL("https://www.foodsafetykorea.go.kr/uploadimg/**"),
      {
        protocol: "https",
        hostname: "www.foodsafetykorea.go.kr",
        port: "",
        pathname: "/common/ecmFileView.do",
      },
    ],
    // 크기마다 변환 횟수를 쓰므로 세 가지만 만든다: 목록(96px의 3배), 휴대폰, 큰 화면.
    imageSizes: [288],
    deviceSizes: [828, 1536],
    // 원본이 바뀌지 않는 사진이라 31일 동안 다시 만들지 않는다.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
