"use client";

import { useState } from "react";
import { removeFridgeItems } from "@/app/fridge/actions";
import { formatDate } from "@/lib/date/koreanDate";
import { EXPIRY_KIND_NAMES, getExpiryStatus } from "@/lib/fridge/expiry";
import type { FridgeItem } from "@/lib/fridge/types";
import { ExpiryAdvice } from "./ExpiryAdvice";
import { ExpiryBadge } from "./ExpiryBadge";
import { FridgeItemForm } from "./FridgeItemForm";
import { RemoveConfirm } from "./RemoveConfirm";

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

  const expiry =
    item.expiresOn &&
    `${EXPIRY_KIND_NAMES[item.expiryKind]} ${formatDate(item.expiresOn, today)}까지`;

  return (
    <li className="px-4 py-3">
      {/* 메모나 기한 안내가 길어도 수정·빼기가 늘 이름 줄 오른쪽에 오게 위에 맞춘다. */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold">{item.name}</span>
            <ExpiryBadge item={item} today={today} />
          </p>
          {expiry && <p className="mt-0.5 text-sm text-muted">{expiry}</p>}
          {item.memo && <p className="mt-0.5 text-sm">{item.memo}</p>}
        </div>
        {mode === "view" && (
          <div className="-my-2 -mr-2 flex shrink-0 text-sm text-muted">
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
        <RemoveConfirm
          question="냉장고에서 뺄까요?"
          label="빼기"
          busyLabel="빼는 중…"
          remove={() => removeFridgeItems([item.id])}
          onCancel={showList}
        />
      ) : (
        <ExpiryAdvice item={item} status={getExpiryStatus(item, today)} />
      )}
    </li>
  );
}
