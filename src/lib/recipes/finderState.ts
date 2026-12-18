import { addIngredients } from "./ingredientSelection";

/** 레시피 찾기 화면에서 고른 것. 뒤로 가기와 공유가 되도록 주소에 담는다. */
export type FinderState = {
  searchBy: "ingredients" | "fridge" | "name";
  ingredients: string[];
  /** 냉장고로 찾을 때, 이 재료가 들어가는 요리만 본다. 냉장고 재료의 id */
  focusId: string | null;
  excludeSeasonings: boolean;
  category: string | null;
  nameQuery: string;
};

export function readFinderState(params: { get(name: string): string | null }): FinderState {
  return {
    searchBy: readSearchBy(params.get("by")),
    // 주소는 누구나 고칠 수 있으므로, 입력 칸과 같은 규칙으로 중복과 빈 이름을 거른다.
    ingredients: addIngredients([], params.get("have") ?? ""),
    focusId: params.get("use") || null,
    excludeSeasonings: params.get("seasoning") !== "include",
    category: params.get("category") || null,
    nameQuery: params.get("q") ?? "",
  };
}

/** 처음 상태와 다른 것만 적는다. 모두 처음 상태면 빈 문자열이다. */
export function toFinderQuery(state: Partial<FinderState>): string {
  const params = new URLSearchParams();
  // 냉장고 재료의 이름은 적지 않는다. 주소는 남에게 보내거나 방문 기록에 남을 수 있다.
  if (state.searchBy && state.searchBy !== "ingredients") params.set("by", state.searchBy);
  if (state.ingredients?.length) params.set("have", state.ingredients.join(","));
  if (state.focusId) params.set("use", state.focusId);
  if (state.excludeSeasonings === false) params.set("seasoning", "include");
  if (state.category) params.set("category", state.category);
  if (state.nameQuery) params.set("q", state.nameQuery);
  // 주소 줄에서 재료 이름이 읽히도록 쉼표는 그대로 둔다.
  return params.toString().replaceAll("%2C", ",");
}

/** 레시피 상세에서 냉장고와 비교할지. 이름으로 찾았거나 주소로 바로 들어와 고른 재료가 없을 때도 비교한다. */
export function comparesWithFridge({ searchBy, ingredients }: FinderState): boolean {
  return searchBy === "fridge" || ingredients.length === 0;
}

function readSearchBy(by: string | null): FinderState["searchBy"] {
  return by === "fridge" || by === "name" ? by : "ingredients";
}

export function withQuery(path: string, query: string): string {
  return query ? `${path}?${query}` : path;
}
