import type { RecipeMatch } from "@/lib/recipes/recommend";
import { withRo } from "@/lib/text/withRo";

const SHOWN_MISSING = 3;

/** 필요한 재료 하나가 한 칸이고, 색이 찬 칸이 가진 재료다. */
export function MatchSummary({ match }: { match: RecipeMatch }) {
  const { have, missing, rate } = match;
  const total = have.length + missing.length;
  // 대신 쓸 수 있다는 안내가 "외 n가지"에 가려지지 않도록 앞에 둔다.
  const ordered = [
    ...missing.filter(({ substitute }) => substitute),
    ...missing.filter(({ substitute }) => !substitute),
  ];
  const hiddenCount = ordered.length - SHOWN_MISSING;

  return (
    <>
      <div className="mt-1.5 flex gap-0.5" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={`h-2.5 max-w-6 flex-1 rounded-xs border border-leaf ${
              index < have.length ? "bg-leaf" : ""
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-sm">
        {Math.round(rate * 100)}% · {total}가지 중 {have.length}가지 있음
      </p>
      {missing.length > 0 && (
        <p className="mt-0.5 text-sm text-muted">
          없음:{" "}
          {ordered.slice(0, SHOWN_MISSING).map(({ key, substitute }, index) => (
            <span key={key}>
              {index > 0 && ", "}
              {key}
              {substitute && (
                <b className="font-medium text-leaf"> ({withRo(substitute.key)} 대신 가능)</b>
              )}
            </span>
          ))}
          {hiddenCount > 0 && ` 외 ${hiddenCount}가지`}
        </p>
      )}
    </>
  );
}
