import { isRealDate } from "../date/koreanDate";
import { checkMemo, readText } from "../userData/formFields";
import type { CookLogInput } from "./types";

export const RATINGS = [1, 2, 3, 4, 5];

export type CookLogErrors = Partial<Record<"cookedOn" | "rating" | "memo", string>>;

type FormResult = { input: CookLogInput; errors: null } | { input: null; errors: CookLogErrors };

/** 브라우저는 보내기 전에, 서버는 저장하기 전에 같은 규칙으로 확인한다. */
export function readCookLogForm(form: FormData, today: string): FormResult {
  const cookedOn = readText(form, "cookedOn");
  const ratingText = readText(form, "rating");
  const memo = readText(form, "memo");
  const rating = ratingText === "" ? null : Number(ratingText);

  const errors: CookLogErrors = {};
  const dateError = checkCookedOn(cookedOn, today);
  if (dateError) errors.cookedOn = dateError;
  if (rating !== null && !RATINGS.includes(rating)) errors.rating = "별점을 다시 골라 주세요.";
  const memoError = checkMemo(memo);
  if (memoError) errors.memo = memoError;
  if (Object.keys(errors).length > 0) return { input: null, errors };

  return { input: { cookedOn, rating, memo }, errors: null };
}

function checkCookedOn(cookedOn: string, today: string): string | null {
  if (!cookedOn) return "해 먹은 날짜를 골라 주세요.";
  if (!isRealDate(cookedOn)) return "날짜를 다시 확인해 주세요.";
  if (cookedOn > today) return "아직 오지 않은 날은 고를 수 없어요.";
  return null;
}
