import { recipeSummaries } from "./recipeSummaries";

/** DB에는 레시피 번호만 저장하므로, 번호로 레시피를 찾는다. 원본에서 빠진 레시피는 없다. */
export const recipeSummaryById = new Map(recipeSummaries.map((recipe) => [recipe.id, recipe]));
