"use client";

import { useState, useTransition } from "react";
import { removeFridgeItems } from "@/app/fridge/actions";
import { describeExpiry } from "@/lib/fridge/expiry";
import type { FridgeItem } from "@/lib/fridge/types";
import { CONNECTION_FAILURE } from "@/lib/userData/messages";

type Props = {
  items: FridgeItem[];
  today: string;
  onRemoved: (names: string[]) => void;
  onClose: () => void;
};

/** 요리에 쓴 재료가 남았을 수 있으므로, 처음에는 아무것도 고르지 않은 채로 묻는다. */
export function UsedItemsPicker({ items, today, onRemoved, onClose }: Props) {
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [failure, setFailure] = useState("");
  const [isRemoving, startRemoving] = useTransition();

  function toggle(id: string) {
    setPickedIds((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  }

  function handleRemove() {
    setFailure("");
    startRemoving(async () => {
      const result = await removeFridgeItems(pickedIds).catch(() => CONNECTION_FAILURE);
      if (result.status === "failed") return setFailure(result.message);
      onRemoved(items.filter(({ id }) => pickedIds.includes(id)).map(({ name }) => name));
    });
  }

  return (
    <>
      <fieldset disabled={isRemoving}>
        <legend className="font-medium">다 쓴 재료가 있나요?</legend>
        <p className="text-sm text-muted">고른 재료만 냉장고에서 빼요.</p>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li key={item.id}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={pickedIds.includes(item.id)}
                  onChange={() => toggle(item.id)}
                  className="size-5 shrink-0 accent-leaf"
                />
                <span className="min-w-0">
                  <span className="font-medium">{item.name}</span>{" "}
                  <span className="text-sm text-muted">
                    {[describeExpiry(item, today), item.memo].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <p role="alert" className="mt-3 text-sm text-soon empty:hidden">
        {failure}
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={handleRemove}
          disabled={isRemoving || pickedIds.length === 0}
          className="button-primary flex-1 sm:flex-none"
        >
          {isRemoving ? "빼는 중…" : "고른 재료 빼기"}
        </button>
        <button type="button" onClick={onClose} disabled={isRemoving} className="button-secondary">
          빼지 않기
        </button>
      </div>
    </>
  );
}
