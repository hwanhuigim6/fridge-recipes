"use client";

import { useId, useState, type FormEvent } from "react";
import { toIngredientKey } from "@/lib/recipes/ingredientKey";
import {
  QUICK_INGREDIENTS,
  addIngredients,
  hasIngredient,
} from "@/lib/recipes/ingredientSelection";

type Props = {
  selected: string[];
  /** 입력 칸에서 추천할 이름 */
  suggestions: string[];
  onAdd: (input: string) => void;
  onRemove: (name: string) => void;
};

export function IngredientPicker({ selected, suggestions, onAdd, onRemove }: Props) {
  const [notice, setNotice] = useState("");
  const inputId = useId();
  // 빠르게 고르는 재료에 없는 것만 앞에 따로 보여 준다.
  const typed = selected.filter((name) => !hasIngredient(QUICK_INGREDIENTS, name));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = String(new FormData(form).get("ingredient") ?? "");

    if (addIngredients(selected, input).length === selected.length) {
      setNotice(explainNothingAdded(input));
      return;
    }
    onAdd(input);
    setNotice("");
    form.reset();
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label htmlFor={inputId} className="sr-only">
          재료 이름
        </label>
        <div className="flex gap-2">
          <input
            id={inputId}
            name="ingredient"
            list={`${inputId}-names`}
            placeholder="재료 이름 입력"
            autoComplete="off"
            enterKeyHint="done"
            maxLength={100}
            onChange={() => setNotice("")}
            aria-describedby={`${inputId}-notice`}
            className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-paper px-4 placeholder:text-muted"
          />
          <button
            type="submit"
            className="h-12 shrink-0 rounded-xl border border-leaf bg-paper px-5 font-medium text-leaf hover:bg-leaf-soft"
          >
            추가
          </button>
        </div>
        <datalist id={`${inputId}-names`}>
          {suggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <p id={`${inputId}-notice`} role="status" className="mt-2 text-sm text-soon empty:hidden">
          {notice}
        </p>
      </form>

      <ul className="mt-3 flex flex-wrap gap-2" aria-label="재료">
        {typed.map((name) => (
          <li key={name}>
            <button
              type="button"
              aria-label={`${name} 빼기`}
              onClick={() => onRemove(name)}
              className="h-10 rounded-lg border border-leaf bg-leaf px-3.5 text-white hover:brightness-110"
            >
              {name} <span aria-hidden="true">×</span>
            </button>
          </li>
        ))}
        {QUICK_INGREDIENTS.map((name) => {
          const isSelected = hasIngredient(selected, name);
          return (
            <li key={name}>
              {/* 고를 때 너비가 변하면 옆 버튼이 밀려 잘못 누르게 되므로, 색만 바꾼다. */}
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => (isSelected ? onRemove(name) : onAdd(name))}
                className={`h-10 rounded-lg border px-3.5 ${
                  isSelected
                    ? "border-leaf bg-leaf text-white hover:brightness-110"
                    : "border-line bg-paper hover:border-leaf"
                }`}
              >
                {name}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function explainNothingAdded(input: string): string {
  const hasName = input.split(",").some((name) => toIngredientKey(name));
  return hasName ? "이미 고른 재료예요." : "재료 이름을 적어 주세요. 예: 두부, 달걀";
}
