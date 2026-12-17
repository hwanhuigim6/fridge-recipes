"use client";

import { useState, useTransition } from "react";
import { CONNECTION_FAILURE, type ActionResult } from "@/lib/userData/messages";

type Props = {
  question: string;
  label: string;
  busyLabel: string;
  remove: () => Promise<ActionResult>;
  onCancel: () => void;
};

/** 되돌릴 수 없는 일을 하기 전에 그 자리에서 한 번 더 묻는다. */
export function RemoveConfirm({ question, label, busyLabel, remove, onCancel }: Props) {
  const [failure, setFailure] = useState("");
  const [isRemoving, startRemoving] = useTransition();

  function handleRemove() {
    startRemoving(async () => {
      const result = await remove().catch(() => CONNECTION_FAILURE);
      // 성공하면 목록이 새로 그려지면서 이 줄이 사라진다.
      if (result.status === "failed") setFailure(result.message);
    });
  }

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
      <p>{question}</p>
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
          {isRemoving ? busyLabel : label}
        </button>
      </div>
      <p role="alert" className="w-full text-sm text-soon empty:hidden">
        {failure}
      </p>
    </div>
  );
}
