import type { RecipeSummary } from "@/lib/recipes/types";
import summaries from "./recipeSummaries.json";

/** scripts/build-recipes.ts가 recipes.json과 함께 만든 목록용 파일 */
export const recipeSummaries: RecipeSummary[] = summaries;
