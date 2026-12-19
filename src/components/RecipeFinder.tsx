"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use } from "react";
import { recipeSummaries } from "@/data/recipeSummaries";
import { hasUsableIngredient } from "@/lib/fridge/fridgeIngredients";
import type { Fridge } from "@/lib/fridge/types";
import { filterByCategory } from "@/lib/recipes/filterByCategory";
import { readFinderState, toFinderQuery, type FinderState } from "@/lib/recipes/finderState";
import { toIngredientKey } from "@/lib/recipes/ingredientKey";
import {
  addIngredients,
  listIngredientNames,
  removeIngredient,
} from "@/lib/recipes/ingredientSelection";
import { recommend } from "@/lib/recipes/recommend";
import { searchByName } from "@/lib/recipes/searchByName";
import type { RecipeSummary } from "@/lib/recipes/types";
import { FridgePicker } from "./FridgePicker";
import { Guide } from "./Guide";
import { IngredientPicker } from "./IngredientPicker";
import { RecipeResults } from "./RecipeResults";
import { RefreshOnReturn } from "./RefreshOnReturn";
import { RetryButton } from "./RetryButton";
import { useFridgeSelection } from "./useFridgeSelection";

const MODES = [
  { searchBy: "ingredients", label: "재료로 찾기" },
  { searchBy: "fridge", label: "냉장고로 찾기" },
  { searchBy: "name", label: "이름으로 찾기" },
] as const;

const CATEGORIES = [...new Set(recipeSummaries.map(({ category }) => category))];
const SUGGESTIONS = listIngredientNames(recipeSummaries);
const ALL_KEYS = new Set(recipeSummaries.flatMap(({ needs }) => needs.map(({ key }) => key)));

type FinderProps = { state: FinderState };

/**
 * 고른 것을 주소에 적는다. 화면은 주소를 읽어 다시 그려진다.
 * 빠르게 두 번 눌렀을 때 먼저 누른 것이 사라지지 않도록, 그려진 값이 아니라 지금 주소에서 고친다.
 */
function updateFinder(change: (current: FinderState) => Partial<FinderState>) {
  const current = readFinderState(new URLSearchParams(window.location.search));
  const query = toFinderQuery({ ...current, ...change(current) });
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

export function RecipeFinder({ fridge }: { fridge: Promise<Fridge> }) {
  const state = readFinderState(useSearchParams());

  return (
    <>
      <div className="flex gap-1 rounded-xl bg-line/60 p-1 sm:w-fit">
        {MODES.map(({ searchBy, label }) => (
          <button
            key={searchBy}
            type="button"
            aria-pressed={state.searchBy === searchBy}
            onClick={() => updateFinder(() => ({ searchBy }))}
            className={`h-10 flex-1 rounded-lg px-1 whitespace-nowrap max-[359px]:text-sm sm:px-5 ${
              state.searchBy === searchBy
                ? "bg-paper font-bold shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {state.searchBy === "ingredients" && <IngredientFinder state={state} />}
        {state.searchBy === "name" && <NameFinder state={state} />}
        {state.searchBy === "fridge" && (
          <Suspense fallback={<p className="py-14 text-center text-muted">냉장고를 여는 중…</p>}>
            <FridgeFinder state={state} fridge={fridge} />
          </Suspense>
        )}
      </div>
    </>
  );
}

function IngredientFinder({ state }: FinderProps) {
  return (
    <>
      <IngredientPicker
        selected={state.ingredients}
        suggestions={SUGGESTIONS}
        onAdd={(input) =>
          updateFinder(({ ingredients }) => ({ ingredients: addIngredients(ingredients, input) }))
        }
        onRemove={(name) =>
          updateFinder(({ ingredients }) => ({ ingredients: removeIngredient(ingredients, name) }))
        }
      />
      <Filters state={state} />
      <IngredientResults state={state} names={state.ingredients}>
        냉장고에 있는 재료를 고르면 많이 맞는 요리부터 보여 드려요.
      </IngredientResults>
    </>
  );
}

function NameFinder({ state }: FinderProps) {
  return (
    <>
      <input
        type="search"
        aria-label="요리 이름"
        placeholder="요리 이름 입력"
        defaultValue={state.nameQuery}
        onChange={(event) => {
          const nameQuery = event.target.value;
          updateFinder(() => ({ nameQuery }));
        }}
        className="field"
      />
      <Filters state={state} />
      <NameResults state={state} />
    </>
  );
}

function FridgeFinder({ state, fridge }: FinderProps & { fridge: Promise<Fridge> }) {
  const selection = useFridgeSelection(use(fridge), state.focusId);

  if (selection.status === "signedOut") {
    return (
      <Guide title="로그인하면 냉장고로 찾을 수 있어요" action={<GuideLink href="/login">로그인</GuideLink>}>
        냉장고에 재료를 넣어 두면 매번 고르지 않아도 돼요.
      </Guide>
    );
  }
  if (selection.status === "failed") {
    return (
      <Guide title="냉장고를 불러오지 못했어요" action={<RetryButton />}>
        잠시 뒤에 다시 시도하거나, 재료를 직접 골라 찾아보세요.
      </Guide>
    );
  }
  if (selection.ingredients.length === 0) {
    return (
      <Guide title="냉장고가 비어 있어요" action={<GuideLink href="/fridge">재료 넣기</GuideLink>}>
        지금 있는 재료를 넣으면 바로 요리를 찾아 드려요.
      </Guide>
    );
  }
  if (!hasUsableIngredient(selection.ingredients)) {
    return (
      <>
        <RefreshOnReturn />
        <FridgePicker ingredients={selection.ingredients} />
        <Guide title="요리에 쓸 수 있는 재료가 없어요">
          새로 산 재료를 냉장고에 넣거나, 재료를 직접 골라 찾아보세요.
        </Guide>
      </>
    );
  }
  return (
    <>
      <RefreshOnReturn />
      <FridgePicker ingredients={selection.ingredients} />
      <Filters state={state} />
      {selection.focus && (
        <p className="mt-4 flex flex-wrap items-center gap-x-3">
          {selection.focus.name} 넣은 요리만 보고 있어요.
          <button
            type="button"
            onClick={() => updateFinder(() => ({ focusId: null }))}
            className="min-h-10 text-leaf underline underline-offset-2"
          >
            모두 보기
          </button>
        </p>
      )}
      <IngredientResults state={state} names={selection.names} focusName={selection.focus?.name}>
        위에서 쓸 재료를 하나 이상 켜 주세요.
      </IngredientResults>
    </>
  );
}

function Filters({ state }: FinderProps) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line pb-3">
      {state.searchBy !== "name" && (
        <label className="flex min-h-10 items-center gap-2">
          <input
            type="checkbox"
            checked={state.excludeSeasonings}
            onChange={(event) => {
              const excludeSeasonings = event.target.checked;
              updateFinder(() => ({ excludeSeasonings }));
            }}
            className="size-4.5 accent-leaf"
          />
          <span>
            기본 양념 빼기 <span className="text-sm text-muted">소금, 간장, 식용유 등</span>
          </span>
        </label>
      )}
      <label className="flex min-h-10 items-center gap-2">
        요리 종류
        <select
          value={state.category ?? ""}
          onChange={(event) => {
            const category = event.target.value || null;
            updateFinder(() => ({ category }));
          }}
          className="h-10 rounded-lg border border-line bg-paper px-2"
        >
          <option value="">전체</option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

type IngredientResultsProps = FinderProps & {
  names: string[];
  /** 있으면 이 재료가 들어가는 요리만 보여 준다. */
  focusName?: string;
  /** 재료를 하나도 고르지 않았을 때의 안내 */
  children: string;
};

function IngredientResults({ state, names, focusName, children }: IngredientResultsProps) {
  const unused = names.filter((name) => !ALL_KEYS.has(toIngredientKey(name)));
  const recipes = filterByCategory(recipeSummaries, state.category);
  const result = recommend(
    focusName ? recipes.filter((recipe) => usesIngredient(recipe, focusName)) : recipes,
    names,
    state,
  );
  const query = toFinderQuery(state);

  return (
    <>
      {unused.length > 0 && (
        <p className="mt-4 text-sm text-muted">
          레시피에 나오지 않는 재료: {unused.join(", ")}. 다른 이름으로도 적어 보세요.
        </p>
      )}
      {result.status === "noIngredients" && <Guide title="재료를 골라 주세요">{children}</Guide>}
      {result.status === "noMatch" && (
        <Guide title="맞는 레시피가 없어요">
          재료를 더 고르거나 요리 종류를 전체로 바꿔 보세요.
        </Guide>
      )}
      {result.status === "found" && (
        <RecipeResults
          // 고른 것이 바뀌면 "더 보기"로 늘린 개수를 처음으로 되돌린다.
          key={`${query} ${names.join(",")}`}
          title={`${focusName ? `${focusName} 넣은` : "고른 재료가 들어가는"} 요리 ${result.items.length.toLocaleString("ko-KR")}개`}
          note="많이 맞는 순서예요."
          items={result.items}
          query={query}
        />
      )}
    </>
  );
}

function NameResults({ state }: FinderProps) {
  const found = searchByName(filterByCategory(recipeSummaries, state.category), state.nameQuery);
  const query = toFinderQuery(state);

  if (found.length === 0) {
    return (
      <Guide title="찾는 요리가 없어요">
        이름을 짧게 적거나 요리 종류를 전체로 바꿔 보세요.
      </Guide>
    );
  }
  return (
    <RecipeResults
      key={query}
      title={`요리 ${found.length.toLocaleString("ko-KR")}개`}
      items={found.map((recipe) => ({ recipe }))}
      query={query}
    />
  );
}

function GuideLink({ href, children }: { href: "/login" | "/fridge"; children: string }) {
  return (
    <Link href={href} className="button-primary">
      {children}
    </Link>
  );
}

function usesIngredient({ needs }: RecipeSummary, name: string) {
  const key = toIngredientKey(name);
  return needs.some((need) => need.key === key);
}
