"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { toFinderQuery, withQuery } from "@/lib/recipes/finderState";
import { chooseFridgeIngredient } from "./useFridgeSelection";

type Props = { itemId: string; className: string; children: ReactNode };

/** 냉장고 재료 하나가 들어가는 요리만 찾아 준다. */
export function CookWithItemLink({ itemId, className, children }: Props) {
  return (
    <Link
      href={withQuery("/recipes", toFinderQuery({ searchBy: "fridge", focusId: itemId }))}
      // 유통기한이 지난 재료는 꺼져 있고, 다른 재료도 전에 꺼 두었을 수 있다.
      onClick={() => chooseFridgeIngredient(itemId, true)}
      className={className}
    >
      {children}
    </Link>
  );
}
