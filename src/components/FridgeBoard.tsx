"use client";

import Link from "next/link";
import { useState } from "react";
import { getExpiryStatus, type ExpiryStatus } from "@/lib/fridge/expiry";
import type { FridgeItem } from "@/lib/fridge/types";
import { toFinderQuery, withQuery } from "@/lib/recipes/finderState";
import { toIngredientKey } from "@/lib/recipes/ingredientKey";
import { FridgeItemForm } from "./FridgeItemForm";
import { FridgeItemRow } from "./FridgeItemRow";
import { RefreshOnReturn } from "./RefreshOnReturn";

const PASSED: ExpiryStatus[] = ["useByPassed", "sellByPassed"];

const SHELVES: { title: string; statuses: ExpiryStatus[] }[] = [
  { title: "기한이 지났어요", statuses: PASSED },
  { title: "먼저 쓰세요", statuses: ["soon"] },
  { title: "아직 여유 있어요", statuses: ["fresh"] },
  { title: "기한을 적지 않았어요", statuses: ["none"] },
];

type Props = { items: FridgeItem[]; today: string; suggestions: string[] };

export function FridgeBoard({ items, today, suggestions }: Props) {
  const [isAdding, setIsAdding] = useState(items.length === 0);
  const [notice, setNotice] = useState("");

  function handleAdded(name: string) {
    const key = toIngredientKey(name);
    const hasSame = items.some((item) => toIngredientKey(item.name) === key);
    setNotice(
      hasSame ? `${name} 추가됨. 같은 재료가 이미 있어서 따로 넣었어요.` : `${name} 추가됨`,
    );
  }

  return (
    <>
      <RefreshOnReturn />
      <p className="mt-1 text-muted">
        {items.length > 0
          ? `재료 ${items.length}개 · 기한이 빠른 순서예요.`
          : "아직 비어 있어요. 지금 있는 재료부터 넣어 보세요."}
      </p>

      {isAdding ? (
        <section className="mt-5 rounded-xl border border-line bg-paper p-4 sm:p-5">
          <h2 className="mb-4 text-lg font-bold">재료 넣기</h2>
          <FridgeItemForm
            suggestions={suggestions}
            // 빈 냉장고는 처음부터 열려 있으므로, 화면을 열자마자 휴대폰 자판이 올라오지 않게 한다.
            autoFocus={items.length > 0}
            notice={notice}
            onSaved={handleAdded}
            onClose={() => {
              setIsAdding(false);
              setNotice("");
            }}
          />
        </section>
      ) : (
        <div className="mt-5 flex gap-2">
          {items.length > 0 && (
            <Link
              href={withQuery("/recipes", toFinderQuery({ searchBy: "fridge" }))}
              className="button-primary flex-1 sm:flex-none"
            >
              이 재료로 요리 찾기
            </Link>
          )}
          <button type="button" onClick={() => setIsAdding(true)} className="button-secondary">
            재료 넣기
          </button>
        </div>
      )}

      {SHELVES.map(({ title, statuses }) => {
        const shelf = items.filter((item) => statuses.includes(getExpiryStatus(item, today)));
        if (shelf.length === 0) return null;
        return (
          <section key={title} className="mt-8">
            <h2 className="font-bold">
              {title} <span className="font-medium text-muted">{shelf.length}</span>
            </h2>
            {statuses === PASSED && (
              <p className="text-sm text-muted">
                먹어도 되는지는{" "}
                <a
                  href="https://www.korea.kr/news/healthView.do?newsId=148911057"
                  target="_blank"
                  rel="noreferrer"
                  className="text-leaf underline underline-offset-2"
                >
                  식약처 안내<span className="sr-only"> (새 창)</span>
                </a>
                를 따랐어요.
              </p>
            )}
            <ul className="mt-2 divide-y divide-line rounded-xl border border-b-4 border-line bg-paper">
              {shelf.map((item) => (
                <FridgeItemRow key={item.id} item={item} today={today} suggestions={suggestions} />
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
