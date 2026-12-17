import type { Metadata } from "next";
import { Suspense } from "react";
import { RecipeFinder } from "@/components/RecipeFinder";
import { loadFridge } from "@/lib/fridge/fridgeStore";

export const metadata: Metadata = { title: "레시피 찾기" };

export default function RecipesPage() {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">레시피 찾기</h1>
      <Suspense fallback={<p className="py-14 text-center text-muted">레시피를 불러오는 중…</p>}>
        {/* 기다리지 않고 넘긴다. 냉장고로 찾을 때만 도착하기를 기다린다. */}
        <RecipeFinder fridge={loadFridge()} />
      </Suspense>
    </>
  );
}
