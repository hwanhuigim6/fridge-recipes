"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import type { CookLogSaveResult } from "@/app/me/cooked/actions";
import { readCookLogForm, type CookLogErrors } from "@/lib/cookLogs/cookLogForm";
import type { CookLog } from "@/lib/cookLogs/types";
import { DATE_MIN, getToday } from "@/lib/date/koreanDate";
import { MEMO_MAX } from "@/lib/userData/formFields";
import { CONNECTION_FAILURE } from "@/lib/userData/messages";
import { Field } from "./Field";
import { RatingInput } from "./Rating";

type Done = { status: "done" };

type Props<Saved extends Done> = {
  /** 고칠 기록. 없으면 새로 적는다. */
  log?: CookLog;
  save: (form: FormData) => Promise<Saved | Exclude<CookLogSaveResult, Done>>;
  onSaved: (cookedOn: string, saved: Saved) => void;
  onClose: () => void;
};

export function CookLogForm<Saved extends Done>({ log, save, onSaved, onClose }: Props<Saved>) {
  const id = useId();
  // 눌러서 여는 폼이라 서버에서 미리 그려지지 않는다. 열었을 때의 오늘 날짜를 쓴다.
  const [today] = useState(() => getToday(new Date()));
  const [errors, setErrors] = useState<CookLogErrors>({});
  const [failure, setFailure] = useState("");
  const [isSaving, startSaving] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const checked = readCookLogForm(formData, getToday(new Date()));
    setErrors(checked.errors ?? {});
    setFailure("");
    if (checked.errors) return;

    startSaving(async () => {
      const result = await save(formData).catch(() => CONNECTION_FAILURE);
      if (result.status === "invalid") return setErrors(result.errors);
      if (result.status === "failed") return setFailure(result.message);
      onSaved(checked.input.cookedOn, result);
    });
  }

  return (
    // 상세에서는 넓고 내 요리의 카드에서는 좁으므로, 화면이 아니라 폼이 놓인 칸의 폭에 맞춘다.
    <form onSubmit={handleSubmit} className="@container">
      <div className="grid gap-4 @lg:grid-cols-2">
        <Field id={`${id}-date`} label="해 먹은 날" error={errors.cookedOn}>
          <input
            id={`${id}-date`}
            name="cookedOn"
            type="date"
            min={DATE_MIN}
            max={today}
            defaultValue={log?.cookedOn ?? today}
            required
            autoFocus
            aria-invalid={Boolean(errors.cookedOn)}
            aria-describedby={`${id}-date-error`}
            className="field"
          />
        </Field>

        <RatingInput defaultValue={log?.rating ?? null} error={errors.rating} />

        <Field
          id={`${id}-memo`}
          label="메모"
          isOptional
          error={errors.memo}
          className="@lg:col-span-2"
        >
          <input
            id={`${id}-memo`}
            name="memo"
            defaultValue={log?.memo}
            maxLength={MEMO_MAX}
            placeholder="예: 간장을 반만 넣으니 딱 좋았음"
            autoComplete="off"
            aria-invalid={Boolean(errors.memo)}
            aria-describedby={`${id}-memo-error`}
            className="field"
          />
        </Field>

        <p role="alert" className="text-sm text-soon empty:hidden @lg:col-span-2">
          {failure}
        </p>
        <div className="flex gap-2 @lg:col-span-2">
          <button type="submit" disabled={isSaving} className="button-primary flex-1 sm:flex-none">
            {isSaving ? "저장하는 중…" : log ? "저장" : "기록하기"}
          </button>
          <button type="button" onClick={onClose} disabled={isSaving} className="button-secondary">
            취소
          </button>
        </div>
      </div>
    </form>
  );
}
