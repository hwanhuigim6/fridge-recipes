export type ParsedIngredient = {
  /** 원문에 적힌 이름. 예: "다진 쇠고기" */
  name: string;
  /** 괄호 안의 설명. 예: 콩(백태, 5g)의 "백태" */
  note: string | null;
  /** 예: "75g(3/4모)", "약간" */
  amount: string | null;
  /** "양념장" 같은 소제목 */
  group: string | null;
};

export type Ingredient = ParsedIngredient & {
  /** 다른 이름과 맞춰 볼 표준명. 예: "소고기" */
  key: string;
};

/** 일치율을 셀 때 쓰는 재료 한 종류 */
export type Need = { key: string; isSeasoning: boolean };

export type Nutrition = {
  kcal: number | null;
  carb: number | null;
  protein: number | null;
  fat: number | null;
  sodium: number | null;
};

export type Recipe = {
  id: number;
  name: string;
  category: string;
  method: string;
  nutrition: Nutrition;
  image: { small: string | null; large: string | null };
  ingredients: Ingredient[];
  /** 중복을 없앤 재료 종류. 목록과 상세가 함께 쓴다. */
  needs: Need[];
  rawIngredients: string;
  steps: { text: string; image: string | null }[];
  tip: string | null;
};

/** 목록과 추천에 쓰는 가벼운 형식. 브라우저로 보낸다. */
export type RecipeSummary = Pick<Recipe, "id" | "name" | "category" | "needs"> & {
  image: string | null;
  kcal: number | null;
};

/** 수집 스크립트가 만들고 앱이 읽는 파일의 형식 */
export type RecipeFile = {
  /** 레시피를 받은 날(한국 시간). 화면의 "레시피 기준일"에 쓴다. */
  collectedOn: string;
  recipes: Recipe[];
};
