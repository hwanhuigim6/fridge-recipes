import { expect, it } from "vitest";
import { recipeFile } from "../../data/recipeFile";
import { recipeSummaries } from "../../data/recipeSummaries";
import { toSummary } from "./toSummary";

it("목록 파일은 상세 파일에서 만든 것과 같다", () => {
  // 다르면 목록과 상세의 일치율이 달라진다. npm run recipes:build로 다시 만든다.
  expect(recipeSummaries).toEqual(recipeFile.recipes.map(toSummary));
});
