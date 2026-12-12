import type { Recipe } from "@/lib/recipes/types";
import { RecipePhoto } from "./RecipePhoto";

const SHOWN_INGREDIENTS = 5;

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const names = [...new Set(recipe.ingredients.map((item) => item.name))];
  const hiddenCount = names.length - SHOWN_INGREDIENTS;
  const facts = [
    recipe.category,
    recipe.method,
    recipe.nutrition.kcal !== null && `${recipe.nutrition.kcal}kcal`,
  ].filter(Boolean);

  return (
    <article className="flex h-full gap-4 rounded-xl border border-line bg-paper p-3">
      <RecipePhoto
        src={recipe.image.small}
        alt={`${recipe.name} 사진`}
        className="size-24 shrink-0 rounded-lg"
      />
      <div className="min-w-0 py-0.5">
        <h3 className="text-lg leading-snug font-bold">{recipe.name}</h3>
        <p className="mt-0.5 text-sm text-muted">{facts.join(" · ")}</p>
        <p className="mt-2 text-sm">
          {names.slice(0, SHOWN_INGREDIENTS).join(", ")}
          {hiddenCount > 0 && ` 외 ${hiddenCount}가지`}
        </p>
      </div>
    </article>
  );
}
