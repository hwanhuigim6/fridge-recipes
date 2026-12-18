import Link from "next/link";
import { findUrgentItems, SOON_DAYS } from "@/lib/fridge/expiry";
import { loadFridge } from "@/lib/fridge/fridgeStore";
import { CookWithItemLink } from "./CookWithItemLink";
import { ExpiryBadge } from "./ExpiryBadge";
import { RefreshOnReturn } from "./RefreshOnReturn";
import { RetryButton } from "./RetryButton";

const SHOWN_ITEMS = 6;

/** 먼저 써야 할 재료가 있을 때만 홈에 나타난다. */
export async function HomeFridge() {
  const fridge = await loadFridge();

  if (fridge.status === "signedOut") return null;
  if (fridge.status === "failed") {
    return (
      <section className="mt-12">
        <h2 className="text-xl font-bold">내 냉장고</h2>
        <p className="mt-1 mb-3 text-muted">
          냉장고를 불러오지 못해서 기한이 가까운 재료를 보여 드릴 수 없어요.
        </p>
        <RetryButton />
      </section>
    );
  }

  const { soon, passed } = findUrgentItems(fridge.items, fridge.today);
  if (soon.length === 0 && passed.length === 0) return <RefreshOnReturn />;
  const shown = soon.slice(0, SHOWN_ITEMS);

  return (
    <section className="mt-12">
      <RefreshOnReturn />
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">내 냉장고</h2>
        <FridgeLink>냉장고 보기</FridgeLink>
      </div>
      {soon.length > 0 && (
        <>
          <p className="mt-1 text-muted">
            기한이 {SOON_DAYS}일 안에 끝나는 재료 {soon.length}개
            {soon.length > shown.length && ` 중 급한 ${shown.length}개`}예요. 먼저 쓰세요.
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((item) => (
              <li key={item.id}>
                <CookWithItemLink
                  itemId={item.id}
                  className="flex h-full min-h-14 items-center justify-between gap-3 rounded-xl border border-line bg-paper px-4 py-2 hover:border-leaf"
                >
                  <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-bold">{item.name}</span>
                    <ExpiryBadge item={item} today={fridge.today} />
                  </span>
                  <span className="shrink-0 text-sm font-medium text-leaf">요리 찾기</span>
                </CookWithItemLink>
              </li>
            ))}
          </ul>
        </>
      )}
      {passed.length > 0 && (
        <p className="mt-3">
          기한이 지난 재료가 {passed.length}개 있어요. <FridgeLink>확인하기</FridgeLink>
        </p>
      )}
    </section>
  );
}

function FridgeLink({ children }: { children: string }) {
  return (
    <Link
      href="/fridge"
      // 글자 자리는 그대로 두고, 휴대폰에서 누르는 곳만 위아래로 8px씩 넓힌다.
      className="-my-2 inline-block shrink-0 py-2 font-medium text-leaf underline underline-offset-4"
    >
      {children}
    </Link>
  );
}
