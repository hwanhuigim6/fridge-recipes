import Link from "next/link";
import { recipeSummaries } from "@/data/recipeSummaries";
import { findUrgentItems } from "@/lib/fridge/expiry";
import { listFridgeIngredients } from "@/lib/fridge/fridgeIngredients";
import { loadFridge } from "@/lib/fridge/fridgeStore";
import type { Fridge } from "@/lib/fridge/types";
import { toFinderQuery } from "@/lib/recipes/finderState";
import { recommend, type RecipeMatch } from "@/lib/recipes/recommend";
import type { RecipeSummary } from "@/lib/recipes/types";
import { RecipeCard } from "./RecipeCard";

const SHOWN_RECIPES = 6;

type HomeRecipe = { recipe: RecipeSummary; match?: RecipeMatch };

/** 냉장고에 쓸 재료가 있으면 많이 맞는 요리를, 없으면 누구에게나 같은 요리를 보여 준다. */
export async function HomeRecipes() {
  const fridge = await loadFridge();
  const matched = findFridgeRecipes(fridge);

  if (matched.length === 0) {
    return (
      <RecipeSection
        title="레시피 둘러보기"
        linkLabel="이름으로 찾기"
        query={toFinderQuery({ searchBy: "name" })}
        items={recipeSummaries.map((recipe) => ({ recipe }))}
      />
    );
  }
  return (
    <RecipeSection
      title="냉장고 재료가 들어가는 요리"
      // 기한이 지나서 뺀 재료는 카드에 "없음"으로 나오므로 이유를 알려 준다.
      note={`${hasPassedItem(fridge) ? "기한이 지난 재료는 빼고 찾았어요. " : ""}많이 맞는 순서예요.`}
      linkLabel="모두 보기"
      query={toFinderQuery({ searchBy: "fridge" })}
      items={matched}
    />
  );
}

/**
 * 냉장고로 찾기 화면을 처음 열었을 때와 같은 조건으로 찾는다.
 * 그 화면에서 켜고 끈 재료는 브라우저에만 있어서 여기서는 알 수 없다.
 */
function findFridgeRecipes(fridge: Fridge): HomeRecipe[] {
  if (fridge.status !== "loaded") return [];

  const names = listFridgeIngredients(fridge.items, fridge.today, {})
    .filter(({ isOn }) => isOn)
    .map(({ name }) => name);
  const result = recommend(recipeSummaries, names, { excludeSeasonings: true });
  return result.status === "found" ? result.items : [];
}

function hasPassedItem(fridge: Fridge): boolean {
  return fridge.status === "loaded" && findUrgentItems(fridge.items, fridge.today).passed.length > 0;
}

type SectionProps = {
  title: string;
  note?: string;
  linkLabel: string;
  query: string;
  items: HomeRecipe[];
};

function RecipeSection({ title, note, linkLabel, query, items }: SectionProps) {
  return (
    <section className="mt-12">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <Link
          href={`/recipes?${query}`}
          // 글자 자리는 그대로 두고, 휴대폰에서 누르는 곳만 위아래로 8px씩 넓힌다.
          className="-my-2 shrink-0 py-2 font-medium text-leaf underline underline-offset-4"
        >
          {linkLabel}
        </Link>
      </div>
      {note && <p className="mt-1 text-muted">{note}</p>}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, SHOWN_RECIPES).map(({ recipe, match }) => (
          <li key={recipe.id}>
            {/* 상세에서도 같은 재료로 계산하고, 돌아갈 때 같은 방법으로 찾는 목록이 열리게 한다. */}
            <RecipeCard recipe={recipe} match={match} query={query} />
          </li>
        ))}
      </ul>
    </section>
  );
}
