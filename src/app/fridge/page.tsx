import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FridgeBoard } from "@/components/FridgeBoard";
import { Guide } from "@/components/Guide";
import { RetryButton } from "@/components/RetryButton";
import { recipeSummaries } from "@/data/recipeSummaries";
import { loadFridge } from "@/lib/fridge/fridgeStore";
import { listIngredientNames } from "@/lib/recipes/ingredientSelection";

export const metadata: Metadata = { title: "내 냉장고" };

export default function FridgePage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">내 냉장고</h1>
      <Suspense fallback={<p className="py-14 text-center text-muted">냉장고를 여는 중…</p>}>
        <FridgeContent />
      </Suspense>
    </div>
  );
}

async function FridgeContent() {
  const fridge = await loadFridge();

  if (fridge.status === "signedOut") {
    return (
      <Guide
        title="로그인하면 냉장고를 쓸 수 있어요"
        action={
          <Link href="/login" className="button-primary">
            로그인
          </Link>
        }
      >
        재료와 기한을 적어 두면 휴대폰과 PC에서 같은 냉장고를 볼 수 있어요.
      </Guide>
    );
  }
  if (fridge.status === "failed") {
    return (
      <Guide title="냉장고를 불러오지 못했어요" action={<RetryButton />}>
        넣어 둔 재료는 그대로 있어요. 잠시 뒤에 다시 시도해 주세요.
      </Guide>
    );
  }
  return (
    <FridgeBoard
      items={fridge.items}
      today={fridge.today}
      suggestions={listIngredientNames(recipeSummaries)}
    />
  );
}
