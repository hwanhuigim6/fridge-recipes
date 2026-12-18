"use client";

import Link from "next/link";
import type { FridgeIngredient } from "@/lib/fridge/fridgeIngredients";
import { chooseFridgeIngredient } from "./useFridgeSelection";

/** 냉장고 재료를 켜고 끈다. 여기서 꺼도 냉장고에서 빠지지 않는다. */
export function FridgePicker({ ingredients }: { ingredients: FridgeIngredient[] }) {
  const usable = ingredients.filter(({ canUse }) => canUse);
  const blocked = ingredients.filter(({ canUse }) => !canUse);
  const hasSellByPassed = usable.some(({ warning }) => warning);

  return (
    <div>
      <ul className="flex flex-wrap gap-2" aria-label="냉장고 재료">
        {usable.map(({ id, name, isOn, warning }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={isOn}
              onClick={() => chooseFridgeIngredient(id, !isOn)}
              className={`min-h-10 rounded-lg border px-3.5 py-1.5 ${
                isOn
                  ? "border-leaf bg-leaf text-white hover:brightness-110"
                  : "border-line bg-paper hover:border-leaf"
              }`}
            >
              {name}
              {warning && <span className="text-sm"> · {warning}</span>}
            </button>
          </li>
        ))}
      </ul>
      {hasSellByPassed && (
        <p className="mt-3 text-sm text-soon">
          유통기한이 지난 재료는 되도록 먹지 않는 게 좋아요. 상태를 확인한 뒤 쓸 때만 켜 주세요.
        </p>
      )}
      {blocked.length > 0 && (
        <p className="mt-3 text-sm text-soon">
          소비기한이 지나서 뺀 재료: {blocked.map(({ name }) => name).join(", ")}
        </p>
      )}
      <p className="mt-3 text-sm">
        {/* 글자 자리는 그대로 두고, 휴대폰에서 누르는 곳만 위아래로 넓힌다. */}
        <Link
          href="/fridge"
          className="-my-2.5 inline-block py-2.5 text-leaf underline underline-offset-2"
        >
          냉장고 고치기
        </Link>
      </p>
    </div>
  );
}
