import Link from "next/link";
import type { ReactNode } from "react";
import type { ExpiryStatus } from "@/lib/fridge/expiry";
import { getExpiryGuide } from "@/lib/fridge/expiryGuide";
import type { Source } from "@/lib/fridge/expiryGuideTables";
import type { FridgeItem } from "@/lib/fridge/types";
import { toFinderQuery, withQuery } from "@/lib/recipes/finderState";
import { chooseFridgeIngredient } from "./useFridgeSelection";

type Props = { item: FridgeItem; status: ExpiryStatus };

/** 기한이 가깝거나 지난 재료에 지금 할 수 있는 일을 알려 준다. */
export function ExpiryAdvice({ item, status }: Props) {
  if (status === "soon") return <CookLink item={item} />;
  if (status === "useByPassed") {
    return (
      <>
        <p className="mt-2 text-sm">
          <strong className="text-soon">먹지 마세요.</strong> 소비기한이 지난 식품은 먹으면 안 돼요.
        </p>
        <PassedGuide name={item.name} />
      </>
    );
  }
  if (status === "sellByPassed") {
    return (
      <>
        <p className="mt-2 text-sm">
          <strong className="text-soon">되도록 먹지 마세요.</strong> 그래도 쓰려면 냄새, 색, 곰팡이와
          언제 열었는지를 먼저 확인하세요.
        </p>
        <CookLink item={item} />
        <PassedGuide name={item.name} />
      </>
    );
  }
  return null;
}

function CookLink({ item }: { item: FridgeItem }) {
  return (
    <p className="text-sm">
      <Link
        href={withQuery("/recipes", toFinderQuery({ searchBy: "fridge", focusId: item.id }))}
        // 유통기한이 지난 재료는 꺼져 있고, 다른 재료도 전에 꺼 두었을 수 있다.
        onClick={() => chooseFridgeIngredient(item.id, true)}
        className="inline-block py-2 text-leaf underline underline-offset-2"
      >
        {item.name} 넣은 요리 찾기
      </Link>
    </p>
  );
}

function PassedGuide({ name }: { name: string }) {
  const { reuse, disposal } = getExpiryGuide(name);

  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer py-2 font-medium">
        {reuse ? "먹지 않고 쓰는 방법과 버리는 방법" : "버리는 방법"}
      </summary>
      <div className="mb-1 space-y-4 rounded-lg bg-ice p-4">
        {reuse && (
          <GuideSection title={reuse.title} source={reuse.source}>
            <p>{reuse.how}</p>
            <p className="mt-1 text-soon">{reuse.caution}</p>
            <p className="mt-1 text-muted">
              생활 정보 글에 나온 방법이라 효과는 다를 수 있어요. 곰팡이가 피었거나 상한 냄새가 나면
              쓰지 말고 버리세요.
            </p>
          </GuideSection>
        )}
        {/* 버리는 방법만 있을 때는 위의 펼치는 줄이 제목을 대신한다. */}
        <GuideSection title={reuse ? "버리는 방법" : null} source={disposal.source}>
          <p>{disposal.how}</p>
          <p className="mt-1 text-muted">지역마다 기준이 다르니 사는 곳의 안내도 확인하세요.</p>
        </GuideSection>
      </div>
    </details>
  );
}

type GuideSectionProps = { title: string | null; source: Source; children: ReactNode };

function GuideSection({ title, source, children }: GuideSectionProps) {
  return (
    <section>
      {title && <h3 className="mb-1 font-bold">{title}</h3>}
      {children}
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        className="inline-block py-1 text-leaf underline underline-offset-2"
      >
        출처: {source.label}
        <span className="sr-only"> (새 창)</span>
      </a>
    </section>
  );
}
