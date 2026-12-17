export const DATE_MIN = "2000-01-01";
export const DATE_MAX = "2099-12-31";

const KOREA_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 한국의 오늘 날짜. 배포 서버의 시계는 세계 표준시라서 그대로 쓰면 아침 9시까지 어제로 나온다. */
export function getToday(now: Date): string {
  return new Date(now.getTime() + KOREA_OFFSET_MS).toISOString().slice(0, 10);
}

/** "12월 19일". 올해가 아니면 "2027년 1월 3일" */
export function formatDate(date: string, today: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const monthAndDay = `${month}월 ${day}일`;
  return date.slice(0, 4) === today.slice(0, 4) ? monthAndDay : `${year}년 ${monthAndDay}`;
}

/** 2월 30일처럼 없는 날짜는 Date가 3월로 바꿔 버리므로, 다시 글로 바꿔 같은지 본다. */
export function isRealDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || text < DATE_MIN || text > DATE_MAX) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}
