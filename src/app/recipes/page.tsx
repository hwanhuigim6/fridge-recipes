import type { Metadata } from "next";
import { Suspense } from "react";
import { RecipeFinder } from "@/components/RecipeFinder";

export const metadata: Metadata = { title: "레시피 찾기" };

export default function RecipesPage() {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">레시피 찾기</h1>
      <Suspense fallback={<p className="py-14 text-center text-muted">레시피를 불러오는 중…</p>}>
        <RecipeFinder />
      </Suspense>
    </>
  );
}
