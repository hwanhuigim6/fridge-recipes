import { describeExpiry, getExpiryStatus, type ExpiryStatus } from "@/lib/fridge/expiry";
import type { FridgeItem } from "@/lib/fridge/types";

const COLORS: Record<ExpiryStatus, string> = {
  useByPassed: "bg-soon text-white",
  sellByPassed: "bg-soon text-white",
  soon: "bg-soon-soft text-soon",
  fresh: "bg-leaf-soft text-leaf",
  none: "bg-line/60 text-muted",
};

export function ExpiryBadge({ item, today }: { item: FridgeItem; today: string }) {
  const color = COLORS[getExpiryStatus(item, today)];
  return (
    <span className={`shrink-0 rounded-md px-2 py-0.5 text-sm font-medium ${color}`}>
      {describeExpiry(item, today)}
    </span>
  );
}
