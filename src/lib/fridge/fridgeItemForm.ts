import { isRealDate } from "../date/koreanDate";
import { toIngredientKey } from "../recipes/ingredientKey";
import { checkMemo, countLetters, readText } from "../userData/formFields";
import type { FridgeItemInput } from "./types";

export const NAME_MAX = 30;

export type FridgeItemErrors = Partial<Record<"name" | "expiresOn" | "memo", string>>;

type FormResult =
  | { input: FridgeItemInput; errors: null }
  | { input: null; errors: FridgeItemErrors };

/** 브라우저는 보내기 전에, 서버는 저장하기 전에 같은 규칙으로 확인한다. */
export function readFridgeItemForm(form: FormData): FormResult {
  const name = readText(form, "name").replace(/\s+/g, " ");
  const expiresOn = readText(form, "expiresOn");
  const memo = readText(form, "memo");

  const errors: FridgeItemErrors = {};
  const nameError = checkName(name);
  if (nameError) errors.name = nameError;
  if (expiresOn && !isRealDate(expiresOn)) errors.expiresOn = "날짜를 다시 확인해 주세요.";
  const memoError = checkMemo(memo);
  if (memoError) errors.memo = memoError;
  if (Object.keys(errors).length > 0) return { input: null, errors };

  return {
    input: {
      name,
      expiresOn: expiresOn || null,
      // 모르는 값이 오면 안전한 쪽인 소비기한으로 본다.
      expiryKind: form.get("expiryKind") === "sell_by" ? "sell_by" : "use_by",
      memo,
    },
    errors: null,
  };
}

function checkName(name: string): string | null {
  // 재료마다 기한이 다르므로 한 번에 하나씩 넣는다.
  if (/[,\n]/.test(name)) return "재료는 하나씩 넣어 주세요.";
  // "다진"처럼 손질 표현만 있고 재료가 없는 이름도 여기서 걸린다.
  if (!toIngredientKey(name)) return "재료 이름을 적어 주세요. 예: 두부, 다진 마늘";
  if (countLetters(name) > NAME_MAX) return `재료 이름은 ${NAME_MAX}자까지 적을 수 있어요.`;
  return null;
}
