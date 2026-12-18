import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink, BackToListLink } from "@/components/BackToListLink";
import { CookLogSection } from "@/components/CookLogSection";
import { FavoriteButton, FavoriteButtonView } from "@/components/FavoriteButton";
import { IngredientList, MatchedIngredientList } from "@/components/IngredientList";
import { RecipePhoto } from "@/components/RecipePhoto";
import { recipeFile } from "@/data/recipeFile";
import { getLoginState } from "@/lib/auth/getLoginState";
import { loadFavorites } from "@/lib/favorites/favoriteStore";
import { loadFridge } from "@/lib/fridge/fridgeStore";
import { pickCoverPhoto } from "@/lib/recipes/photos";
import type { Nutrition, Recipe } from "@/lib/recipes/types";

type Props = PageProps<"/recipes/[id]">;

const recipeById = new Map(recipeFile.recipes.map((recipe) => [String(recipe.id), recipe]));

export function generateStaticParams() {
  return [...recipeById.keys()].map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = recipeById.get((await params).id);
  if (!recipe) return {};
  return { title: recipe.name, description: `${recipe.name}의 재료와 만드는 법, 영양 정보` };
}

/** 냉장고로 찾다가 들어온 경우에만 DB를 읽는다. */
async function loadFridgeIfChosen(searchParams: Props["searchParams"]) {
  return (await searchParams).by === "fridge" ? loadFridge() : null;
}

export default async function RecipePage({ params, searchParams }: Props) {
  const recipe = recipeById.get((await params).id);
  if (!recipe) notFound();

  const { id, name, category, method, nutrition, image, ingredients, needs, steps, tip } = recipe;
  const kcal = nutrition.kcal !== null && `${nutrition.kcal}kcal`;

  return (
    <article className="mx-auto max-w-3xl">
      <Suspense fallback={<BackLink href="/recipes">레시피 찾기</BackLink>}>
        <BackToListLink />
      </Suspense>
      <RecipePhoto
        photo={pickCoverPhoto(image)}
        alt={`${name} 사진`}
        sizes="(min-width: 768px) 768px, 100vw"
        loading="eager"
        // 완성 사진은 대부분 세로 사진이라, 16:9로 자르면 그릇 아래가 잘리는 요리가 있다.
        className="mt-2 aspect-[4/3] w-full rounded-xl sm:aspect-[3/2]"
      />
      <h1 className="mt-5 text-3xl leading-tight font-bold tracking-tight">{name}</h1>
      <p className="mt-1 text-muted">{[category, method, kcal].filter(Boolean).join(" · ")}</p>
      <div className="mt-4">
        <Suspense fallback={<FavoriteButtonView isFavorite={false} />}>
          {/* 기다리지 않고 넘긴다. 저장했는지 확인하는 동안에도 레시피는 바로 보인다. */}
          <FavoriteButton recipeId={id} favorites={loadFavorites()} />
        </Suspense>
      </div>

      <section className="mt-8">
        <Suspense fallback={<IngredientList ingredients={ingredients} match={null} />}>
          <MatchedIngredientList
            ingredients={ingredients}
            needs={needs}
            fridge={loadFridgeIfChosen(searchParams)}
          />
        </Suspense>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">만드는 법</h2>
        <Steps name={name} steps={steps} />
      </section>

      {tip && (
        <section className="mt-10 rounded-xl bg-leaf-soft p-5">
          <h2 className="font-bold text-leaf">요리 팁</h2>
          <p className="mt-1.5 leading-relaxed">{tip}</p>
        </section>
      )}

      {/* 로그인했는지만 넘긴다. 브라우저에 계정 정보를 보낼 필요가 없다. */}
      <CookLogSection recipeId={id} loginStatus={getLoginState().then(({ status }) => status)} />

      <section className="mt-10">
        <h2 className="text-xl font-bold">영양 정보</h2>
        <NutritionTable nutrition={nutrition} />
      </section>
    </article>
  );
}

function Steps({ name, steps }: Pick<Recipe, "name" | "steps">) {
  if (steps.length === 0) {
    return <p className="mt-3 text-muted">원본 자료에 만드는 법이 적혀 있지 않아요.</p>;
  }
  return (
    <ol className="mt-4 space-y-3">
      {steps.map((step, index) => (
        <li key={index} className="rounded-xl border border-line bg-paper p-4 sm:flex sm:gap-5">
          {step.image && (
            <RecipePhoto
              photo={step.image}
              alt={`${name} ${index + 1}단계 사진`}
              sizes="(min-width: 640px) 224px, 100vw"
              className="mb-3 aspect-[4/3] w-full rounded-lg sm:mb-0 sm:w-56 sm:shrink-0"
            />
          )}
          <div>
            <p className="font-bold text-leaf">{index + 1}단계</p>
            <p className="mt-1 leading-relaxed">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function NutritionTable({ nutrition }: { nutrition: Nutrition }) {
  const rows = [
    ["열량", nutrition.kcal, "kcal"],
    ["탄수화물", nutrition.carb, "g"],
    ["단백질", nutrition.protein, "g"],
    ["지방", nutrition.fat, "g"],
    ["나트륨", nutrition.sodium, "mg"],
  ] as const;

  return (
    <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-5">
      {rows.map(([label, value, unit]) => (
        <div key={label} className="bg-paper px-4 py-3 first:col-span-2 sm:first:col-span-1">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="font-bold">{value === null ? "정보 없음" : `${value}${unit}`}</dd>
        </div>
      ))}
    </dl>
  );
}
