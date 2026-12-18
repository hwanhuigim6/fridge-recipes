import Link from "next/link";
import { withQuery } from "@/lib/recipes/finderState";
import type { RecipeMatch } from "@/lib/recipes/recommend";
import type { RecipeSummary } from "@/lib/recipes/types";
import { MatchSummary } from "./MatchSummary";
import { RecipePhoto } from "./RecipePhoto";

const SHOWN_INGREDIENTS = 4;

type Props = {
  recipe: RecipeSummary;
  /** 고른 재료와 비교한 결과. 없으면 재료 이름만 보여 준다. */
  match?: RecipeMatch;
  /** 상세 화면에서도 같은 재료로 계산하고, 목록으로 돌아올 수 있게 넘기는 값 */
  query?: string;
};

export function RecipeCard({ recipe, match, query = "" }: Props) {
  const facts = [recipe.category, recipe.kcal !== null && `${recipe.kcal}kcal`].filter(Boolean);

  return (
    <article className="relative flex h-full gap-4 rounded-xl border border-line bg-paper p-3 hover:border-leaf">
      <RecipePhoto
        photo={recipe.image}
        alt=""
        sizes="96px"
        className="size-24 shrink-0 rounded-lg"
      />
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="text-lg leading-snug font-bold">
          {/* 카드 어디를 눌러도 열리도록 링크를 카드 전체로 넓힌다. */}
          <Link
            href={withQuery(`/recipes/${recipe.id}`, query)}
            className="after:absolute after:inset-0 after:rounded-xl"
          >
            {recipe.name}
          </Link>
        </h3>
        {match ? (
          <MatchSummary match={match} />
        ) : (
          <>
            <p className="mt-0.5 text-sm text-muted">{facts.join(" · ")}</p>
            <p className="mt-2 text-sm">{listIngredients(recipe)}</p>
          </>
        )}
      </div>
    </article>
  );
}

function listIngredients({ needs }: RecipeSummary): string {
  const names = needs.filter(({ isSeasoning }) => !isSeasoning).map(({ key }) => key);
  const hiddenCount = names.length - SHOWN_INGREDIENTS;
  const shown = names.slice(0, SHOWN_INGREDIENTS).join(", ");
  return hiddenCount > 0 ? `${shown} 외 ${hiddenCount}가지` : shown;
}
