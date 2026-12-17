import type { NextConfig } from "next";
import { readSupabaseConfig } from "./src/lib/supabase/config";

// 로그인 설정이 잘못되었으면 배포하기 전에 빌드를 멈춘다.
readSupabaseConfig(process.env);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Vercel의 사진 변환 한도를 쓰지 않도록, 식품안전나라 사진을 원본 주소 그대로 보여 준다.
    unoptimized: true,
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
