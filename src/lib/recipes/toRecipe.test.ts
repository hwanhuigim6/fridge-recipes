import { describe, expect, it } from "vitest";
import type { RawRecipe } from "../foodsafety/collectRecipes";
import { toRecipe } from "./toRecipe";

const raw = {
  RCP_SEQ: "28",
  RCP_NM: "새우 두부 계란찜",
  RCP_PAT2: "반찬",
  RCP_WAY2: "찌기",
  INFO_ENG: "220",
  INFO_NA: "",
  ATT_FILE_NO_MAIN: "http://www.foodsafetykorea.go.kr/uploadimg/cook/10_00028_2.png",
  ATT_FILE_NO_MK: "",
  RCP_PARTS_DTLS: "새우두부계란찜\n연두부 75g(3/4모)",
  MANUAL01: "1. 손질된 새우를 끓는 물에\n데쳐 건진다.a",
  MANUAL_IMG01: "http://www.foodsafetykorea.go.kr/uploadimg/cook/20_00028_1.png",
  MANUAL02: "",
  MANUAL03: "5. 지름 3cm",
} as unknown as RawRecipe;

describe("API 응답을 앱의 레시피로 바꾸기", () => {
  const { recipe } = toRecipe(raw);

  it("번호는 숫자로, 사진은 https로 바꾼다", () => {
    expect(recipe.id).toBe(28);
    expect(recipe.image.small?.url).toBe(
      "https://www.foodsafetykorea.go.kr/uploadimg/cook/10_00028_2.png",
    );
  });

  it("대표 사진과 단계 사진 중 무거운 것을 표시한다", () => {
    const stepUrl = "https://www.foodsafetykorea.go.kr/uploadimg/cook/20_00028_1.png";
    const measured = toRecipe(raw, { [stepUrl]: 10_000_000 }).recipe;
    expect(measured.image.small?.isHeavy).toBe(false);
    expect(measured.steps[0].image).toEqual({ url: stepUrl, isHeavy: true });
  });

  it("비어 있는 값은 0이 아니라 null로 둔다", () => {
    expect(recipe.nutrition).toMatchObject({ kcal: 220, sodium: null, fat: null });
    expect(recipe.image.large).toBeNull();
    expect(recipe.tip).toBeNull();
  });

  it("영양성분이 모두 0이면 적지 않은 것으로 보고 null로 둔다 (1057번)", () => {
    const zeros = { INFO_ENG: "0", INFO_CAR: "0", INFO_PRO: "0", INFO_FAT: "0", INFO_NA: "0" };
    const { nutrition } = toRecipe({ ...raw, ...zeros }).recipe;
    expect(Object.values(nutrition)).toEqual([null, null, null, null, null]);
  });

  it("일부만 0이면 그대로 둔다", () => {
    const { nutrition } = toRecipe({ ...raw, INFO_FAT: "0" }).recipe;
    expect(nutrition).toMatchObject({ kcal: 220, fat: 0 });
  });

  it("팁의 줄 바꿈 태그를 줄 바꿈으로 바꾼다", () => {
    const tip = "• 소금을 줄였어요.<br>\n\n• 찍어 먹어요.";
    expect(toRecipe({ ...raw, RCP_NA_TIP: tip }).recipe.tip).toBe(
      "• 소금을 줄였어요.\n• 찍어 먹어요.",
    );
  });

  it("빈 단계를 빼고, 원문 번호와 끝의 a/b/c를 지운다", () => {
    expect(recipe.steps.map((step) => step.text)).toEqual([
      "손질된 새우를 끓는 물에 데쳐 건진다.",
      "지름 3cm",
    ]);
  });

  it("보정표로 292번을 나누고, 원문은 그대로 둔다", () => {
    const text = "저염재래된장 콩(백태, 5g), 표고버섯(5g)";
    const fixed = toRecipe({ ...raw, RCP_SEQ: "292", RCP_PARTS_DTLS: text });
    expect(fixed.recipe.ingredients[0]).toMatchObject({ group: "저염재래된장", name: "콩" });
    expect(fixed.recipe.rawIngredients).toBe(text);
    expect(fixed.problems).toEqual([]);
  });

  it("원문이 바뀌어 보정표가 맞지 않으면 알린다", () => {
    const changed = toRecipe({ ...raw, RCP_SEQ: "292" });
    expect(changed.problems.join()).toContain("보정표가 맞지 않음");
  });
});
