"use client";

import { useSearchParams } from "next/navigation";
import { recipeSummaries } from "@/data/recipeSummaries";
import { readFinderState, toFinderQuery, type FinderState } from "@/lib/recipes/finderState";
import { toIngredientKey } from "@/lib/recipes/ingredientKey";
import {
  addIngredients,
  listIngredientNames,
  removeIngredient,
} from "@/lib/recipes/ingredientSelection";
import { recommend } from "@/lib/recipes/recommend";
import { searchByName } from "@/lib/recipes/searchByName";
import { IngredientPicker } from "./IngredientPicker";
import { RecipeResults } from "./RecipeResults";

const CATEGORIES = [...new Set(recipeSummaries.map(({ category }) => category))];
const SUGGESTIONS = listIngredientNames(recipeSummaries);
const ALL_KEYS = new Set(recipeSummaries.flatMap(({ needs }) => needs.map(({ key }) => key)));

/**
 * 고른 것을 주소에 적는다. 화면은 주소를 읽어 다시 그려진다.
 * 빠르게 두 번 눌렀을 때 먼저 누른 것이 사라지지 않도록, 그려진 값이 아니라 지금 주소에서 고친다.
 */
function updateFinder(change: (current: FinderState) => Partial<FinderState>) {
  const current = readFinderState(new URLSearchParams(window.location.search));
  const query = toFinderQuery({ ...current, ...change(current) });
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

export function RecipeFinder() {
  const state = readFinderState(useSearchParams());
  const query = toFinderQuery(state);

  return (
    <>
      <div className="flex gap-1 rounded-xl bg-line/60 p-1 sm:w-fit">
        <ModeButton
          isActive={state.searchBy === "ingredients"}
          onClick={() => updateFinder(() => ({ searchBy: "ingredients" }))}
        >
          재료로 찾기
        </ModeButton>
        <ModeButton
          isActive={state.searchBy === "name"}
          onClick={() => updateFinder(() => ({ searchBy: "name" }))}
        >
          이름으로 찾기
        </ModeButton>
      </div>

      <div className="mt-5">
        {state.searchBy === "name" ? (
          <input
            type="search"
            aria-label="요리 이름"
            placeholder="요리 이름 입력"
            defaultValue={state.nameQuery}
            onChange={(event) => {
              const nameQuery = event.target.value;
              updateFinder(() => ({ nameQuery }));
            }}
            className="h-12 w-full rounded-xl border border-line bg-paper px-4 placeholder:text-muted"
          />
        ) : (
          <IngredientPicker
            selected={state.ingredients}
            suggestions={SUGGESTIONS}
            onAdd={(input) =>
              updateFinder(({ ingredients }) => ({
                ingredients: addIngredients(ingredients, input),
              }))
            }
            onRemove={(name) =>
              updateFinder(({ ingredients }) => ({
                ingredients: removeIngredient(ingredients, name),
              }))
            }
          />
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line pb-3">
        {state.searchBy === "ingredients" && (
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

      {state.searchBy === "name" ? (
        <NameResults state={state} query={query} />
      ) : (
        <IngredientResults state={state} query={query} />
      )}
    </>
  );
}

type ResultsProps = { state: FinderState; query: string };

function IngredientResults({ state, query }: ResultsProps) {
  const unused = state.ingredients.filter((name) => !ALL_KEYS.has(toIngredientKey(name)));
  const result = recommend(inCategory(state.category), state.ingredients, state);

  return (
    <>
      {unused.length > 0 && (
        <p className="mt-4 text-sm text-muted">
          레시피에 나오지 않는 재료: {unused.join(", ")}. 다른 이름으로도 적어 보세요.
        </p>
      )}
      {result.status === "noIngredients" && (
        <Guide title="재료를 골라 주세요">
          냉장고에 있는 재료를 고르면 많이 맞는 요리부터 보여 드려요.
        </Guide>
      )}
      {result.status === "noMatch" && (
        <Guide title="맞는 레시피가 없어요">
          재료를 더 고르거나 요리 종류를 전체로 바꿔 보세요.
        </Guide>
      )}
      {result.status === "found" && (
        <RecipeResults
          key={query}
          title={`고른 재료가 들어가는 요리 ${result.items.length.toLocaleString("ko-KR")}개`}
          note="많이 맞는 순서예요."
          items={result.items}
          query={query}
        />
      )}
    </>
  );
}

function NameResults({ state, query }: ResultsProps) {
  const found = searchByName(inCategory(state.category), state.nameQuery);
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

function inCategory(category: string | null) {
  if (!category) return recipeSummaries;
  return recipeSummaries.filter((recipe) => recipe.category === category);
}

type ModeButtonProps = { isActive: boolean; onClick: () => void; children: string };

function ModeButton({ isActive, onClick, children }: ModeButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={`h-10 flex-1 rounded-lg px-5 whitespace-nowrap ${
        isActive ? "bg-paper font-bold shadow-xs" : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Guide({ title, children }: { title: string; children: string }) {
  return (
    <div role="status" className="py-14 text-center">
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 text-muted">{children}</p>
    </div>
  );
}
