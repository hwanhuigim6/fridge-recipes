"use client";

import Link from "next/link";
import { Suspense, use, useState } from "react";
import { addCookLog } from "@/app/me/cooked/actions";
import type { LoginState } from "@/lib/auth/getLoginState";
import { formatDate, getToday } from "@/lib/date/koreanDate";
import { CookLogForm } from "./CookLogForm";

type LoginStatus = Promise<LoginState["status"]>;

type Props = { recipeId: number; loginStatus: LoginStatus };

/** 만드는 법을 다 따라 한 자리에서 바로 기록할 수 있게 한다. */
export function CookLogSection({ recipeId, loginStatus }: Props) {
  const [isWriting, setIsWriting] = useState(false);
  const [savedDate, setSavedDate] = useState("");

  return (
    <section className="mt-10 rounded-xl border border-line bg-paper p-4 sm:p-5">
      <h2 className="text-lg font-bold">요리 기록</h2>
      <p role="status" className="mt-1 text-muted">
        {savedDate ? (
          <>
            <span className="font-medium text-leaf">{savedDate}에 해 먹었다고 기록했어요.</span>{" "}
            <Link
              href="/me/cooked"
              className="inline-block text-leaf underline underline-offset-2"
            >
              내 요리에서 보기
            </Link>
          </>
        ) : (
          "언제 해 먹었는지, 맛은 어땠는지 남겨 두세요."
        )}
      </p>
      <div className="mt-4">
        {isWriting ? (
          <Suspense fallback={<p className="py-3 text-muted">로그인을 확인하는 중…</p>}>
            <CookLogWriter
              recipeId={recipeId}
              loginStatus={loginStatus}
              onSaved={(cookedOn) => {
                setSavedDate(formatDate(cookedOn, getToday(new Date())));
                setIsWriting(false);
              }}
              onClose={() => setIsWriting(false)}
            />
          </Suspense>
        ) : (
          <button
            type="button"
            onClick={() => {
              setSavedDate("");
              setIsWriting(true);
            }}
            className="button-secondary w-full sm:w-auto"
          >
            해 먹었어요
          </button>
        )}
      </div>
    </section>
  );
}

type WriterProps = Props & { onSaved: (cookedOn: string) => void; onClose: () => void };

function CookLogWriter({ recipeId, loginStatus, onSaved, onClose }: WriterProps) {
  if (use(loginStatus) === "signedOut") {
    return (
      <p role="status">
        로그인하면 기록할 수 있어요.{" "}
        <Link href="/login" className="text-leaf underline underline-offset-2">
          로그인
        </Link>
      </p>
    );
  }
  return (
    <CookLogForm
      save={(form) => addCookLog(recipeId, form)}
      onSaved={onSaved}
      onClose={onClose}
    />
  );
}
