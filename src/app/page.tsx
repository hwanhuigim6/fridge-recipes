import Link from "next/link";
import { Suspense } from "react";
import { HomeFinder } from "@/components/HomeFinder";
import { HomeFridge } from "@/components/HomeFridge";
import { RecipeCard } from "@/components/RecipeCard";
import { recipeSummaries } from "@/data/recipeSummaries";
import { listIngredientNames } from "@/lib/recipes/ingredientSelection";

const SHOWN_RECIPES = 6;

export default function Home() {
  return (
    <>
      <h1 className="text-3xl leading-tight font-bold tracking-tight">냉장고에 뭐가 있나요?</h1>
      <p className="mt-2 mb-6 text-muted">
        재료를 고르면 레시피 {recipeSummaries.length.toLocaleString("ko-KR")}개 중에서 많이 맞는
        요리부터 보여 드려요.
      </p>
      <HomeFinder suggestions={listIngredientNames(recipeSummaries)} />

      {/* 늦게 도착하므로, 고르던 재료 버튼이 밀리지 않게 그 아래에 둔다. */}
      <Suspense>
        <HomeFridge />
      </Suspense>

      <div className="mt-12 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">레시피 둘러보기</h2>
        <Link
          href="/recipes?by=name"
          className="shrink-0 font-medium text-leaf underline underline-offset-4"
        >
          이름으로 찾기
        </Link>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recipeSummaries.slice(0, SHOWN_RECIPES).map((recipe) => (
          <li key={recipe.id}>
            <RecipeCard recipe={recipe} />
          </li>
        ))}
      </ul>
    </>
  );
}
