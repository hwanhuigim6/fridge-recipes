"use client";

import { useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { saveFridgeItem } from "@/app/fridge/actions";
import { EXPIRY_KIND_NAMES } from "@/lib/fridge/expiry";
import {
  DATE_MAX,
  DATE_MIN,
  MEMO_MAX,
  NAME_MAX,
  readFridgeItemForm,
  type FridgeItemErrors,
} from "@/lib/fridge/fridgeItemForm";
import { CONNECTION_FAILURE } from "@/lib/userData/messages";
import type { ExpiryKind, FridgeItem } from "@/lib/fridge/types";

const EXPIRY_KINDS: ExpiryKind[] = ["use_by", "sell_by"];

type Props = {
  /** 고칠 재료. 없으면 새로 넣는다. */
  item?: FridgeItem;
  suggestions: string[];
  autoFocus?: boolean;
  /** 방금 저장한 결과. 이어서 적은 것이 틀리면 오류만 보여 준다. */
  notice?: string;
  onSaved: (name: string) => void;
  onClose: () => void;
};

export function FridgeItemForm({
  item,
  suggestions,
  autoFocus = true,
  notice = "",
  onSaved,
  onClose,
}: Props) {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<FridgeItemErrors>({});
  const [failure, setFailure] = useState("");
  const [isSaving, startSaving] = useTransition();
  const hasProblem = failure !== "" || Object.keys(errors).length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const checked = readFridgeItemForm(formData);
    setErrors(checked.errors ?? {});
    setFailure("");
    if (checked.errors) return;

    startSaving(async () => {
      const result = await saveFridgeItem(item?.id ?? null, formData).catch(
        () => CONNECTION_FAILURE,
      );
      if (result.status === "invalid") return setErrors(result.errors);
      if (result.status === "failed") return setFailure(result.message);
      onSaved(checked.input.name);
      if (item) return;
      // 장을 본 뒤 여러 재료를 이어서 넣을 수 있게, 비우고 이름 칸으로 돌아간다.
      form.reset();
      nameRef.current?.focus();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field id={`${id}-name`} label="재료 이름" error={errors.name} className="sm:col-span-2">
        <input
          ref={nameRef}
          id={`${id}-name`}
          name="name"
          list={`${id}-names`}
          defaultValue={item?.name}
          maxLength={NAME_MAX}
          placeholder="예: 두부"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={`${id}-name-error`}
          className="field"
        />
        <datalist id={`${id}-names`}>
          {suggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </Field>

      <Field id={`${id}-date`} label="기한" isOptional error={errors.expiresOn}>
        <input
          id={`${id}-date`}
          name="expiresOn"
          type="date"
          min={DATE_MIN}
          max={DATE_MAX}
          defaultValue={item?.expiresOn ?? undefined}
          aria-invalid={Boolean(errors.expiresOn)}
          aria-describedby={`${id}-date-error ${id}-date-help`}
          className="field"
        />
      </Field>

      <fieldset>
        <legend className="mb-1.5 font-medium">기한 종류</legend>
        <div className="flex h-12 gap-1 rounded-xl bg-line/60 p-1">
          {EXPIRY_KINDS.map((kind) => (
            <label
              key={kind}
              className="flex flex-1 items-center justify-center rounded-lg text-muted has-checked:bg-paper has-checked:font-bold has-checked:text-ink has-checked:shadow-xs has-focus-visible:outline-2 has-focus-visible:outline-leaf"
            >
              <input
                type="radio"
                name="expiryKind"
                value={kind}
                defaultChecked={kind === (item?.expiryKind ?? "use_by")}
                className="sr-only"
              />
              {EXPIRY_KIND_NAMES[kind]}
            </label>
          ))}
        </div>
      </fieldset>

      <p id={`${id}-date-help`} className="text-sm text-muted sm:col-span-2">
        포장에 적힌 종류를 골라 주세요. 간장이나 잼처럼 품질유지기한이 적힌 재료는 기한을 비워
        두세요.
      </p>

      <Field
        id={`${id}-memo`}
        label="메모"
        isOptional
        error={errors.memo}
        className="sm:col-span-2"
      >
        <input
          id={`${id}-memo`}
          name="memo"
          defaultValue={item?.memo}
          maxLength={MEMO_MAX}
          placeholder="예: 반 모 남음"
          autoComplete="off"
          aria-invalid={Boolean(errors.memo)}
          aria-describedby={`${id}-memo-error`}
          className="field"
        />
      </Field>

      <p role="alert" className="text-sm text-soon empty:hidden sm:col-span-2">
        {failure}
      </p>
      <p role="status" className="text-sm font-medium text-leaf empty:hidden sm:col-span-2">
        {!hasProblem && notice}
      </p>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={isSaving} className="button-primary flex-1 sm:flex-none">
          {isSaving ? "저장하는 중…" : item ? "저장" : "넣기"}
        </button>
        <button type="button" onClick={onClose} disabled={isSaving} className="button-secondary">
          {item ? "취소" : "닫기"}
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  id: string;
  label: string;
  isOptional?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
};

function Field({ id, label, isOptional, error, className = "", children }: FieldProps) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label} {isOptional && <span className="text-sm font-normal text-muted">선택</span>}
      </label>
      {children}
      <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-soon empty:hidden">
        {error}
      </p>
    </div>
  );
}
