import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Guide } from "@/components/Guide";
import { RecipeCard } from "@/components/RecipeCard";
import { RefreshOnReturn } from "@/components/RefreshOnReturn";
import { RetryButton } from "@/components/RetryButton";
import { recipeSummaries } from "@/data/recipeSummaries";
import { loadFavorites } from "@/lib/favorites/favoriteStore";

export const metadata: Metadata = { title: "내 요리" };

const recipeById = new Map(recipeSummaries.map((recipe) => [recipe.id, recipe]));

export default function MyRecipesPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">내 요리</h1>
      <Suspense fallback={<p className="py-14 text-center text-muted">저장한 요리를 불러오는 중…</p>}>
        <SavedRecipes />
      </Suspense>
    </>
  );
}

async function SavedRecipes() {
  const favorites = await loadFavorites();

  if (favorites.status === "signedOut") {
    return (
      <Guide
        title="로그인하면 요리를 저장할 수 있어요"
        action={
          <Link href="/login" className="button-primary">
            로그인
          </Link>
        }
      >
        마음에 드는 레시피를 저장해 두면 여기에서 모아 볼 수 있어요.
      </Guide>
    );
  }
  if (favorites.status === "failed") {
    return (
      <Guide title="저장한 요리를 불러오지 못했어요" action={<RetryButton />}>
        저장한 요리는 그대로 있어요. 잠시 뒤에 다시 시도해 주세요.
      </Guide>
    );
  }
  if (favorites.recipeIds.length === 0) {
    return (
      <Guide
        title="아직 저장한 요리가 없어요"
        action={
          <Link href="/recipes" className="button-primary">
            레시피 찾기
          </Link>
        }
      >
        레시피에서 저장을 누르면 여기에 모여요.
      </Guide>
    );
  }

  const recipes = favorites.recipeIds.flatMap((id) => recipeById.get(id) ?? []);
  // 레시피를 새로 받았을 때 원본에서 빠진 요리가 있을 수 있다.
  const missingCount = favorites.recipeIds.length - recipes.length;

  return (
    <section className="mt-6">
      <RefreshOnReturn />
      <h2 className="font-bold">
        저장한 요리 <span className="font-medium text-muted">{favorites.recipeIds.length}</span>
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe) => (
          <li key={recipe.id}>
            {/* 상세에서 냉장고에 있는 재료와 비교해 보여 주고, 이 화면으로 돌아오게 한다. */}
            <RecipeCard recipe={recipe} query="by=fridge&from=me" />
          </li>
        ))}
      </ul>
      {missingCount > 0 && (
        <p className="mt-4 text-sm text-muted">
          저장한 요리 중 {missingCount}개는 원본 자료에서 빠져서 보여 드릴 수 없어요.
        </p>
      )}
    </section>
  );
}
