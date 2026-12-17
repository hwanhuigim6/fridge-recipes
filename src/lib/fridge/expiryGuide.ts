import { toIngredientKey } from "../recipes/ingredientKey";
import {
  DEFAULT_DISPOSAL,
  DISPOSAL_RULES,
  REUSE_IDEAS,
  type Disposal,
  type ReuseIdea,
} from "./expiryGuideTables";

export type ExpiryGuide = {
  /** 출처가 있는 방법을 찾지 못한 재료는 null. 지어내지 않고 버리는 방법만 알려 준다. */
  reuse: ReuseIdea | null;
  disposal: Disposal;
};

/** 기한이 지난 재료를 먹지 않고 쓰는 방법과 버리는 방법 */
export function getExpiryGuide(name: string): ExpiryGuide {
  const key = toIngredientKey(name);
  return {
    reuse: REUSE_IDEAS.find(({ names }) => names.includes(key)) ?? null,
    disposal: DISPOSAL_RULES.find(({ names }) => names.includes(key)) ?? DEFAULT_DISPOSAL,
  };
}
