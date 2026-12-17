import { Suspense } from "react";
import { HomeFinder } from "@/components/HomeFinder";
import { HomeFridge } from "@/components/HomeFridge";
import { HomeRecipes } from "@/components/HomeRecipes";
import { recipeSummaries } from "@/data/recipeSummaries";
import { listIngredientNames } from "@/lib/recipes/ingredientSelection";

export default function Home() {
  return (
    <>
      <h1 className="text-3xl leading-tight font-bold tracking-tight">냉장고에 뭐가 있나요?</h1>
      <p className="mt-2 mb-6 text-muted">
        재료를 고르면 레시피 {recipeSummaries.length.toLocaleString("ko-KR")}개 중에서 많이 맞는
        요리부터 보여 드려요.
      </p>
      <HomeFinder suggestions={listIngredientNames(recipeSummaries)} />

      {/* 냉장고를 읽어야 정해지는 부분이다. 늦게 도착해도 고르던 재료 버튼이 밀리지 않게 그 아래에 둔다. */}
      <Suspense fallback={<p className="py-14 text-center text-muted">레시피를 불러오는 중…</p>}>
        <HomeFridge />
        <HomeRecipes />
      </Suspense>
    </>
  );
}
