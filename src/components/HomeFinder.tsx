"use client";

import Link from "next/link";
import { useState } from "react";
import { toFinderQuery, withQuery } from "@/lib/recipes/finderState";
import { addIngredients, removeIngredient } from "@/lib/recipes/ingredientSelection";
import { IngredientPicker } from "./IngredientPicker";

export function HomeFinder({ suggestions }: { suggestions: string[] }) {
  const [ingredients, setIngredients] = useState<string[]>([]);

  return (
    <>
      <IngredientPicker
        selected={ingredients}
        suggestions={suggestions}
        onAdd={(input) => setIngredients((current) => addIngredients(current, input))}
        onRemove={(name) => setIngredients((current) => removeIngredient(current, name))}
      />
      {ingredients.length > 0 ? (
        <Link
          href={withQuery("/recipes", toFinderQuery({ ingredients }))}
          className="mt-5 flex h-13 items-center justify-center rounded-xl bg-leaf font-bold text-white hover:brightness-110"
        >
          {ingredients.length}가지 재료로 요리 찾기
        </Link>
      ) : (
        <p className="mt-5 flex h-13 items-center justify-center rounded-xl border border-dashed border-line text-muted">
          재료를 하나 이상 골라 주세요
        </p>
      )}
    </>
  );
}
