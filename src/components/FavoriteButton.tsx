"use client";

import Link from "next/link";
import { use, useOptimistic, useState, useTransition } from "react";
import { saveFavorite } from "@/app/me/actions";
import type { Favorites } from "@/lib/favorites/favoriteStore";
import { CONNECTION_FAILURE } from "@/lib/userData/messages";

type Props = { recipeId: number; favorites: Promise<Favorites> };

export function FavoriteButton({ recipeId, favorites }: Props) {
  const loaded = use(favorites);
  const [isFavorite, showFavorite] = useOptimistic(
    loaded.status === "loaded" && loaded.recipeIds.includes(recipeId),
  );
  const [, startSaving] = useTransition();
  const [needsLogin, setNeedsLogin] = useState(false);
  const [failure, setFailure] = useState("");

  if (loaded.status === "failed") {
    return <p className="text-sm text-muted">저장한 요리인지 확인하지 못했어요.</p>;
  }

  function handleClick() {
    if (loaded.status === "signedOut") return setNeedsLogin(true);
    setFailure("");
    // 누른 결과를 먼저 보여 주고, 저장하지 못하면 원래대로 돌아간다.
    startSaving(async () => {
      showFavorite(!isFavorite);
      const result = await saveFavorite(recipeId, !isFavorite).catch(() => CONNECTION_FAILURE);
      if (result.status === "failed") setFailure(result.message);
    });
  }

  return (
    <>
      <FavoriteButtonView isFavorite={isFavorite} onClick={handleClick} />
      <p role="alert" className="mt-2 text-sm text-soon empty:hidden">
        {failure}
      </p>
      {needsLogin && (
        <p role="status" className="mt-2 text-sm">
          로그인하면 저장할 수 있어요.{" "}
          <Link href="/login" className="text-leaf underline underline-offset-2">
            로그인
          </Link>
        </p>
      )}
    </>
  );
}

type ViewProps = { isFavorite: boolean; onClick?: () => void };

/** 저장했는지 확인하는 동안에는 onClick 없이 자리만 잡아 둔다. */
export function FavoriteButtonView({ isFavorite, onClick }: ViewProps) {
  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      disabled={!onClick}
      onClick={onClick}
      className={`flex h-11 items-center gap-2 rounded-xl border px-4 font-medium disabled:opacity-60 ${
        isFavorite ? "border-leaf bg-leaf-soft text-leaf" : "border-line bg-paper hover:border-leaf"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className={`size-5 stroke-current stroke-[1.7] ${isFavorite ? "fill-current" : "fill-none"}`}
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6.5 4h11v16L12 16l-5.5 4Z" />
      </svg>
      {isFavorite ? "저장됨" : "저장"}
    </button>
  );
}
