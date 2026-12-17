"use client";

import { useState } from "react";
import type { RecipeMatch } from "@/lib/recipes/recommend";
import type { RecipeSummary } from "@/lib/recipes/types";
import { RecipeCard } from "./RecipeCard";

const PAGE_SIZE = 24;

type Props = {
  title: string;
  note?: string;
  items: { recipe: RecipeSummary; match?: RecipeMatch }[];
  query: string;
};

export function RecipeResults({ title, note, items, query }: Props) {
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const hiddenCount = items.length - shownCount;

  return (
    <section className="mt-5">
      <h2 className="text-lg font-bold" aria-live="polite">
        {title}
      </h2>
      {note && <p className="text-sm text-muted">{note}</p>}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, shownCount).map(({ recipe, match }) => (
          <li key={recipe.id}>
            <RecipeCard recipe={recipe} match={match} query={query} />
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShownCount((count) => count + PAGE_SIZE)}
          className="mt-4 h-12 w-full rounded-xl border border-line bg-paper font-medium hover:border-leaf"
        >
          더 보기 ({hiddenCount.toLocaleString("ko-KR")}개 남음)
        </button>
      )}
    </section>
  );
}
