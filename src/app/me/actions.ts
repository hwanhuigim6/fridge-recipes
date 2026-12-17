"use server";

import { refresh } from "next/cache";
import { recipeSummaries } from "@/data/recipeSummaries";
import { deleteFavorite, insertFavorite } from "@/lib/favorites/favoriteStore";
import { SAVE_FAILURE, SIGNED_OUT_FAILURE } from "@/lib/userData/messages";

export type FavoriteResult = { status: "done" } | { status: "failed"; message: string };

/** 요리를 저장하거나 저장을 해제한다. */
export async function saveFavorite(recipeId: number, isFavorite: boolean): Promise<FavoriteResult> {
  // 서버 액션은 화면을 거치지 않고도 부를 수 있으므로, 있는 레시피인지 확인한다.
  if (!recipeSummaries.some(({ id }) => id === recipeId)) return SAVE_FAILURE;

  const result = isFavorite ? await insertFavorite(recipeId) : await deleteFavorite(recipeId);
  if (result === "signedOut") return SIGNED_OUT_FAILURE;
  if (result !== "done") return SAVE_FAILURE;
  refresh();
  return { status: "done" };
}
