import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CookLogCard } from "@/components/CookLogCard";
import { Guide } from "@/components/Guide";
import { RefreshOnReturn } from "@/components/RefreshOnReturn";
import { RetryButton } from "@/components/RetryButton";
import { recipeSummaryById } from "@/data/recipeSummaryById";
import { loadCookLogs } from "@/lib/cookLogs/cookLogStore";

export const metadata: Metadata = { title: "해 먹은 요리" };

export default function CookedRecipesPage() {
  return (
    <Suspense fallback={<p className="py-14 text-center text-muted">요리 기록을 불러오는 중…</p>}>
      <CookedRecipes />
    </Suspense>
  );
}

async function CookedRecipes() {
  const cookLogs = await loadCookLogs();

  if (cookLogs.status === "signedOut") {
    return (
      <Guide
        title="로그인하면 요리를 기록할 수 있어요"
        action={
          <Link href="/login" className="button-primary">
            로그인
          </Link>
        }
      >
        해 먹은 날짜와 별점, 메모를 남겨 두면 여기에서 모아 볼 수 있어요.
      </Guide>
    );
  }
  if (cookLogs.status === "failed") {
    return (
      <Guide title="요리 기록을 불러오지 못했어요" action={<RetryButton />}>
        남겨 둔 기록은 그대로 있어요. 잠시 뒤에 다시 시도해 주세요.
      </Guide>
    );
  }
  if (cookLogs.logs.length === 0) {
    return (
      <Guide
        title="아직 해 먹은 기록이 없어요"
        action={
          <Link href="/recipes" className="button-primary">
            레시피 찾기
          </Link>
        }
      >
        레시피 아래쪽의 ‘해 먹었어요’를 누르면 여기에 모여요.
      </Guide>
    );
  }

  return (
    <section className="mt-5">
      <RefreshOnReturn />
      <h2 className="sr-only">해 먹은 요리</h2>
      <p className="text-muted">기록 {cookLogs.logs.length}개 · 최근에 먹은 순서예요.</p>
      <ul className="mt-3 grid items-start gap-3 lg:grid-cols-2">
        {cookLogs.logs.map((log) => {
          const recipe = recipeSummaryById.get(log.recipeId);
          return (
            <li key={log.id}>
              <CookLogCard
                log={log}
                // 화면에 쓰는 것만 브라우저로 보낸다.
                recipe={recipe && { name: recipe.name, image: recipe.image }}
                today={cookLogs.today}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
