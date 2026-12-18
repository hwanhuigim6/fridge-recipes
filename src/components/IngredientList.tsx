"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use } from "react";
import { listPassedNames } from "@/lib/fridge/fridgeIngredients";
import type { Fridge } from "@/lib/fridge/types";
import { comparesWithFridge, readFinderState, type FinderState } from "@/lib/recipes/finderState";
import { WATER } from "@/lib/recipes/ingredientTables";
import { matchRecipe, toOwnedKeys, type RecipeMatch } from "@/lib/recipes/recommend";
import type { Ingredient, Need } from "@/lib/recipes/types";
import { withRo } from "@/lib/text/withRo";
import { useFridgeSelection } from "./useFridgeSelection";

type Props = { ingredients: Ingredient[]; needs: Need[] };

type MatchedProps = Props & { fridge: Promise<Fridge> };

/** 목록에서 고른 재료나 냉장고 재료로, 목록과 같은 계산을 해서 있는 재료와 없는 재료를 표시한다. */
export function MatchedIngredientList({ fridge, ...props }: MatchedProps) {
  const state = readFinderState(useSearchParams());

  if (comparesWithFridge(state)) {
    return <FridgeIngredientList {...props} state={state} fridge={fridge} />;
  }
  return (
    <IngredientList
      ingredients={props.ingredients}
      match={toMatch(props.needs, state.ingredients, state)}
    />
  );
}

function FridgeIngredientList({ fridge, state, ...props }: MatchedProps & { state: FinderState }) {
  const selection = useFridgeSelection(use(fridge));
  if (selection.status !== "loaded") {
    return (
      <IngredientList
        ingredients={props.ingredients}
        match={null}
        hasFridgeError={selection.status === "failed"}
      />
    );
  }

  const match = toMatch(props.needs, selection.names, state);
  const missingKeys = match?.missing.map(({ key }) => key) ?? [];
  const passedNames = listPassedNames(selection.ingredients, missingKeys).join(", ");
  return (
    <IngredientList
      ingredients={props.ingredients}
      match={match}
      // 냉장고에 있는 재료가 "없음"으로 나오면 이유를 알 수 없으므로 함께 알려 준다.
      note={`내 냉장고와 비교했어요.${passedNames && ` 기한이 지나서 뺀 재료: ${passedNames}`}`}
    />
  );
}

function toMatch(needs: Need[], ownedNames: string[], state: FinderState): RecipeMatch | null {
  return ownedNames.length > 0 ? matchRecipe(needs, toOwnedKeys(ownedNames), state) : null;
}

type ListProps = {
  ingredients: Ingredient[];
  match: RecipeMatch | null;
  /** 무엇과 비교했는지. 비교한 결과가 있을 때만 보여 준다. */
  note?: string;
  hasFridgeError?: boolean;
};

export function IngredientList({ ingredients, match, note, hasFridgeError = false }: ListProps) {
  return (
    <>
      <h2 className="text-xl font-bold">
        재료{" "}
        {match && (
          <span className="text-base font-medium text-muted">
            {match.have.length + match.missing.length}가지 중 {match.have.length}가지 있음
          </span>
        )}
      </h2>
      {match && note && <p className="mt-1 text-sm text-muted">{note}</p>}
      {hasFridgeError && (
        <p className="mt-1 text-sm text-soon">
          냉장고를 불러오지 못해서 있는 재료를 표시하지 못했어요.
        </p>
      )}
      {!match && !hasFridgeError && (
        <p className="mt-1 text-sm text-muted">
          <Link href="/recipes" className="text-leaf underline underline-offset-2">
            가진 재료를 고르면
          </Link>{" "}
          있는 재료와 없는 재료를 나눠 보여 드려요.
        </p>
      )}
      {groupIngredients(ingredients).map(({ group, items }, index) => (
        <div key={index} className="mt-4">
          {group && <h3 className="text-sm font-bold text-muted">{group}</h3>}
          <ul>
            {items.map((ingredient, itemIndex) => (
              <IngredientRow key={itemIndex} ingredient={ingredient} match={match} />
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

function IngredientRow({ ingredient, match }: { ingredient: Ingredient; match: RecipeMatch | null }) {
  const { name, note, amount, key } = ingredient;
  const substitute = match?.missing.find((item) => item.key === key)?.substitute;

  return (
    <li className="flex items-start justify-between gap-4 border-b border-line py-2.5">
      <div className="min-w-0">
        {name}
        {note && ` (${note})`} {amount && <span className="text-muted">{amount}</span>}
        {substitute && <p className="text-sm text-muted">{substitute.reason}</p>}
      </div>
      {match && key !== WATER && <StatusTag ingredientKey={key} match={match} />}
    </li>
  );
}

function StatusTag({ ingredientKey, match }: { ingredientKey: string; match: RecipeMatch }) {
  const tagClass = "shrink-0 rounded-md px-2 py-0.5 text-sm font-medium";
  if (match.have.includes(ingredientKey)) {
    return <span className={`${tagClass} bg-leaf-soft text-leaf`}>있음</span>;
  }

  const missing = match.missing.find(({ key }) => key === ingredientKey);
  // 계산에서 뺀 재료를 "없음"으로 보여 주면 위의 "n가지 중 n가지"와 맞지 않는다.
  if (!missing) return <span className="shrink-0 py-0.5 text-sm text-muted">기본 양념</span>;
  if (missing.substitute) {
    return (
      <span className={`${tagClass} bg-soon-soft text-soon`}>
        {withRo(missing.substitute.key)} 대신 가능
      </span>
    );
  }
  return <span className={`${tagClass} bg-line/60 text-muted`}>없음</span>;
}

/** 원문의 순서를 지키면서, 이어지는 같은 소제목끼리 묶는다. */
function groupIngredients(ingredients: Ingredient[]) {
  const groups: { group: string | null; items: Ingredient[] }[] = [];
  for (const ingredient of ingredients) {
    const last = groups.at(-1);
    if (last && last.group === ingredient.group) last.items.push(ingredient);
    else groups.push({ group: ingredient.group, items: [ingredient] });
  }
  return groups;
}
