"use client";

import Link from "next/link";
import { useState } from "react";
import { editCookLog, removeCookLog } from "@/app/me/cooked/actions";
import type { CookLog } from "@/lib/cookLogs/types";
import { formatDate } from "@/lib/date/koreanDate";
import type { RecipeSummary } from "@/lib/recipes/types";
import { CookLogForm } from "./CookLogForm";
import { RatingStars } from "./Rating";
import { RecipePhoto } from "./RecipePhoto";
import { RemoveConfirm } from "./RemoveConfirm";

/** recipe가 없으면 원본 자료에서 빠진 요리다. 직접 적은 기록은 그대로 보여 준다. */
type Props = { log: CookLog; recipe?: Pick<RecipeSummary, "name" | "image">; today: string };

export function CookLogCard({ log, recipe, today }: Props) {
  const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
  const showLog = () => setMode("view");
  const name = recipe?.name ?? "원본 자료에서 빠진 요리";
  const date = formatDate(log.cookedOn, today);

  return (
    <article className="rounded-xl border border-line bg-paper p-3">
      <div className="flex gap-4">
        <RecipePhoto
          photo={recipe?.image ?? null}
          alt=""
          sizes="96px"
          className="size-24 shrink-0 rounded-lg"
        />
        <div className="min-w-0 flex-1 py-0.5">
          <h3 className="text-lg leading-snug font-bold">
            {recipe ? (
              <Link
                href={`/recipes/${log.recipeId}?by=fridge&from=cooked`}
                className="hover:text-leaf"
              >
                {name}
              </Link>
            ) : (
              <span className="text-muted">{name}</span>
            )}
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
            {date}
            {log.rating !== null && <RatingStars rating={log.rating} />}
          </p>
          {log.memo && <p className="mt-2 text-sm">{log.memo}</p>}
          {mode === "view" && (
            <div className="-mb-1 -ml-2.5 mt-1 flex text-sm text-muted">
              <button
                type="button"
                aria-label={`${date} ${name} 기록 수정`}
                onClick={() => setMode("edit")}
                className="h-10 rounded-lg px-2.5 hover:bg-ice hover:text-ink"
              >
                수정
              </button>
              <button
                type="button"
                aria-label={`${date} ${name} 기록 지우기`}
                onClick={() => setMode("remove")}
                className="h-10 rounded-lg px-2.5 hover:bg-ice hover:text-ink"
              >
                지우기
              </button>
            </div>
          )}
        </div>
      </div>
      {mode === "edit" && (
        <div className="mt-3 border-t border-line pt-4">
          <CookLogForm
            log={log}
            save={(form) => editCookLog(log.id, form)}
            onSaved={showLog}
            onClose={showLog}
          />
        </div>
      )}
      {mode === "remove" && (
        <RemoveConfirm
          question="이 기록을 지울까요?"
          label="지우기"
          busyLabel="지우는 중…"
          remove={() => removeCookLog(log.id)}
          onCancel={showLog}
        />
      )}
    </article>
  );
}
