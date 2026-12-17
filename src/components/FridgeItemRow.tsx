"use client";

import { useState, useTransition } from "react";
import { removeFridgeItem } from "@/app/fridge/actions";
import {
  EXPIRY_KIND_NAMES,
  describeExpiry,
  formatDate,
  getExpiryStatus,
  type ExpiryStatus,
} from "@/lib/fridge/expiry";
import { CONNECTION_FAILURE } from "@/lib/userData/messages";
import type { FridgeItem } from "@/lib/fridge/types";
import { ExpiryAdvice } from "./ExpiryAdvice";
import { FridgeItemForm } from "./FridgeItemForm";

const BADGE_COLORS: Record<ExpiryStatus, string> = {
  useByPassed: "bg-soon text-white",
  sellByPassed: "bg-soon text-white",
  soon: "bg-soon-soft text-soon",
  fresh: "bg-leaf-soft text-leaf",
  none: "bg-line/60 text-muted",
};

type Props = { item: FridgeItem; today: string; suggestions: string[] };

export function FridgeItemRow({ item, today, suggestions }: Props) {
  const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
  const showList = () => setMode("view");

  if (mode === "edit") {
    return (
      <li className="p-4">
        <FridgeItemForm
          item={item}
          suggestions={suggestions}
          onSaved={showList}
          onClose={showList}
        />
      </li>
    );
  }

  const status = getExpiryStatus(item, today);
  const expiry =
    item.expiresOn &&
    `${EXPIRY_KIND_NAMES[item.expiryKind]} ${formatDate(item.expiresOn, today)}까지`;

  return (
    <li className="px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold">{item.name}</span>
            <span
              className={`shrink-0 rounded-md px-2 py-0.5 text-sm font-medium ${BADGE_COLORS[status]}`}
            >
              {describeExpiry(item, today)}
            </span>
          </p>
          {expiry && <p className="mt-0.5 text-sm text-muted">{expiry}</p>}
          {item.memo && <p className="mt-0.5 text-sm">{item.memo}</p>}
        </div>
        {mode === "view" && (
          <div className="-mr-2 flex shrink-0 text-sm text-muted">
            <button
              type="button"
              aria-label={`${item.name} 수정`}
              onClick={() => setMode("edit")}
              className="h-10 rounded-lg px-2.5 hover:bg-ice hover:text-ink"
            >
              수정
            </button>
            <button
              type="button"
              aria-label={`${item.name} 빼기`}
              onClick={() => setMode("remove")}
              className="h-10 rounded-lg px-2.5 hover:bg-ice hover:text-ink"
            >
              빼기
            </button>
          </div>
        )}
      </div>
      {mode === "remove" ? (
        <RemoveConfirm id={item.id} onCancel={showList} />
      ) : (
        <ExpiryAdvice item={item} status={status} />
      )}
    </li>
  );
}

function RemoveConfirm({ id, onCancel }: { id: string; onCancel: () => void }) {
  const [failure, setFailure] = useState("");
  const [isRemoving, startRemoving] = useTransition();

  function handleRemove() {
    startRemoving(async () => {
      const result = await removeFridgeItem(id).catch(() => CONNECTION_FAILURE);
      // 성공하면 목록이 새로 그려지면서 이 줄이 사라진다.
      if (result.status === "failed") setFailure(result.message);
    });
  }

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
      <p>냉장고에서 뺄까요?</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isRemoving}
          className="h-10 rounded-lg border border-line px-4 hover:border-leaf"
        >
          취소
        </button>
        <button
          type="button"
          autoFocus
          onClick={handleRemove}
          disabled={isRemoving}
          className="h-10 rounded-lg bg-soon px-4 font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {isRemoving ? "빼는 중…" : "빼기"}
        </button>
      </div>
      <p role="alert" className="w-full text-sm text-soon empty:hidden">
        {failure}
      </p>
    </div>
  );
}
