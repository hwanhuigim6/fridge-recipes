"use client";

import { useState } from "react";
import { removeFridgeItems } from "@/app/fridge/actions";
import { formatDate } from "@/lib/date/koreanDate";
import {
  EXPIRY_KIND_NAMES,
  describeExpiry,
  getExpiryStatus,
  type ExpiryStatus,
} from "@/lib/fridge/expiry";
import type { FridgeItem } from "@/lib/fridge/types";
import { ExpiryAdvice } from "./ExpiryAdvice";
import { FridgeItemForm } from "./FridgeItemForm";
import { RemoveConfirm } from "./RemoveConfirm";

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
        <RemoveConfirm
          question="냉장고에서 뺄까요?"
          label="빼기"
          busyLabel="빼는 중…"
          remove={() => removeFridgeItems([item.id])}
          onCancel={showList}
        />
      ) : (
        <ExpiryAdvice item={item} status={status} />
      )}
    </li>
  );
}
