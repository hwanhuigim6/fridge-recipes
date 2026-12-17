"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { withQuery } from "@/lib/recipes/finderState";

/** 내 요리의 어느 화면에서 왔는지(from)에 따라 돌아갈 곳 */
const MY_PAGES = new Map([
  ["me", "/me"],
  ["cooked", "/me/cooked"],
]);

/** 고른 재료와 필터가 그대로인 목록으로 돌아간다. 내 요리에서 왔으면 내 요리로 돌아간다. */
export function BackToListLink() {
  const params = useSearchParams();
  const myPage = MY_PAGES.get(params.get("from") ?? "");
  if (myPage) return <BackLink href={myPage}>내 요리</BackLink>;
  return <BackLink href={withQuery("/recipes", params.toString())}>레시피 찾기</BackLink>;
}

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="-ml-2 inline-block rounded-lg px-2 py-2 text-muted hover:text-ink">
      ← {children}
    </Link>
  );
}
