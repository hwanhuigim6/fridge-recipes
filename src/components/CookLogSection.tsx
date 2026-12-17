"use client";

import Link from "next/link";
import { Suspense, use, useState, type ReactNode } from "react";
import { addCookLog } from "@/app/me/cooked/actions";
import type { LoginState } from "@/lib/auth/getLoginState";
import { formatDate, getToday } from "@/lib/date/koreanDate";
import type { Fridge } from "@/lib/fridge/types";
import { CookLogForm } from "./CookLogForm";
import { UsedItemsPicker } from "./UsedItemsPicker";

type Props = { recipeId: number; loginStatus: Promise<LoginState["status"]> };

/** 만드는 법을 다 따라 한 자리에서 바로 기록하고, 다 쓴 재료를 냉장고에서 뺀다. */
export function CookLogSection({ recipeId, loginStatus }: Props) {
  const [step, setStep] = useState<"idle" | "writing" | "removing">("idle");
  const [savedDate, setSavedDate] = useState("");
  const [usedInFridge, setUsedInFridge] = useState<Fridge | null>(null);
  const [removedNames, setRemovedNames] = useState<string[]>([]);

  function startWriting() {
    setSavedDate("");
    setUsedInFridge(null);
    setRemovedNames([]);
    setStep("writing");
  }

  function handleSaved(cookedOn: string, fridge: Fridge) {
    setSavedDate(formatDate(cookedOn, getToday(new Date())));
    setUsedInFridge(fridge);
    setStep(fridge.status === "loaded" && fridge.items.length > 0 ? "removing" : "idle");
  }

  return (
    <section className="mt-10 rounded-xl border border-line bg-paper p-4 sm:p-5">
      <h2 className="text-lg font-bold">요리 기록</h2>
      <div role="status" className="mt-1 text-muted">
        {savedDate ? (
          <p>
            <span className="font-medium text-leaf">{savedDate}에 해 먹었다고 기록했어요.</span>{" "}
            <TextLink href="/me/cooked">내 요리에서 보기</TextLink>
          </p>
        ) : (
          <p>언제 해 먹었는지, 맛은 어땠는지 남겨 두세요.</p>
        )}
        {removedNames.length > 0 && <p>냉장고에서 뺀 재료: {removedNames.join(", ")}</p>}
        {usedInFridge && usedInFridge.status !== "loaded" && (
          <p>
            냉장고를 불러오지 못했어요. 다 쓴 재료는{" "}
            <TextLink href="/fridge">내 냉장고</TextLink>에서 빼 주세요.
          </p>
        )}
      </div>
      <div className="mt-4">
        {step === "idle" && (
          <button type="button" onClick={startWriting} className="button-secondary w-full sm:w-auto">
            해 먹었어요
          </button>
        )}
        {step === "writing" && (
          <Suspense fallback={<p className="py-3 text-muted">로그인을 확인하는 중…</p>}>
            <CookLogWriter
              recipeId={recipeId}
              loginStatus={loginStatus}
              onSaved={handleSaved}
              onClose={() => setStep("idle")}
            />
          </Suspense>
        )}
        {step === "removing" && usedInFridge?.status === "loaded" && (
          <UsedItemsPicker
            items={usedInFridge.items}
            today={usedInFridge.today}
            onRemoved={(names) => {
              setRemovedNames(names);
              setStep("idle");
            }}
            onClose={() => setStep("idle")}
          />
        )}
      </div>
    </section>
  );
}

type WriterProps = Props & {
  onSaved: (cookedOn: string, usedInFridge: Fridge) => void;
  onClose: () => void;
};

function CookLogWriter({ recipeId, loginStatus, onSaved, onClose }: WriterProps) {
  if (use(loginStatus) === "signedOut") {
    return (
      <p role="status">
        로그인하면 기록할 수 있어요. <TextLink href="/login">로그인</TextLink>
      </p>
    );
  }
  return (
    <CookLogForm
      save={(form) => addCookLog(recipeId, form)}
      onSaved={(cookedOn, { usedInFridge }) => onSaved(cookedOn, usedInFridge)}
      onClose={onClose}
    />
  );
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-block text-leaf underline underline-offset-2">
      {children}
    </Link>
  );
}
