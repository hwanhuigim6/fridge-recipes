import type { ExpiryKind, FridgeItem } from "./types";

export type ExpiryStatus = "useByPassed" | "sellByPassed" | "soon" | "fresh" | "none";

type Dated = Pick<FridgeItem, "expiresOn" | "expiryKind">;

const SOON_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
const KOREA_OFFSET_MS = 9 * 60 * 60 * 1000;

export const EXPIRY_KIND_NAMES: Record<ExpiryKind, string> = {
  use_by: "소비기한",
  sell_by: "유통기한",
};

/** 한국의 오늘 날짜. 배포 서버의 시계는 세계 표준시라서 그대로 쓰면 아침 9시까지 어제로 나온다. */
export function getToday(now: Date): string {
  return new Date(now.getTime() + KOREA_OFFSET_MS).toISOString().slice(0, 10);
}

export function getExpiryStatus({ expiresOn, expiryKind }: Dated, today: string): ExpiryStatus {
  if (!expiresOn) return "none";
  const daysLeft = countDaysLeft(expiresOn, today);
  if (daysLeft < 0) return expiryKind === "use_by" ? "useByPassed" : "sellByPassed";
  return daysLeft <= SOON_DAYS ? "soon" : "fresh";
}

/** "D-3", "D-day", "소비기한 2일 지남", "기한 없음" */
export function describeExpiry({ expiresOn, expiryKind }: Dated, today: string): string {
  if (!expiresOn) return "기한 없음";
  const daysLeft = countDaysLeft(expiresOn, today);
  if (daysLeft < 0) return `${EXPIRY_KIND_NAMES[expiryKind]} ${-daysLeft}일 지남`;
  return daysLeft === 0 ? "D-day" : `D-${daysLeft}`;
}

/** "12월 19일". 올해가 아니면 "2027년 1월 3일" */
export function formatDate(date: string, today: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const monthAndDay = `${month}월 ${day}일`;
  return date.slice(0, 4) === today.slice(0, 4) ? monthAndDay : `${year}년 ${monthAndDay}`;
}

/** 기한이 빠른 순서. 지난 재료가 맨 위, 기한 없는 재료가 맨 뒤에 온다. */
export function sortByExpiry<T extends Pick<FridgeItem, "expiresOn" | "name">>(items: T[]): T[] {
  return items.toSorted((a, b) => {
    if (a.expiresOn !== b.expiresOn) {
      if (!a.expiresOn) return 1;
      if (!b.expiresOn) return -1;
      return a.expiresOn < b.expiresOn ? -1 : 1;
    }
    return a.name.localeCompare(b.name, "ko");
  });
}

function countDaysLeft(expiresOn: string, today: string): number {
  return (Date.parse(expiresOn) - Date.parse(today)) / DAY_MS;
}
