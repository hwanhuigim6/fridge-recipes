"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { withQuery } from "@/lib/recipes/finderState";

/** 고른 재료와 필터가 그대로인 목록으로 돌아간다. */
export function BackToListLink() {
  return <BackLink href={withQuery("/recipes", useSearchParams().toString())} />;
}

export function BackLink({ href }: { href: string }) {
  return (
    <Link href={href} className="-ml-2 inline-block rounded-lg px-2 py-2 text-muted hover:text-ink">
      ← 레시피 찾기
    </Link>
  );
}
