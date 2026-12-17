import { describe, expect, it } from "vitest";
import { formatDate, getToday } from "./koreanDate";

describe("한국의 오늘 날짜", () => {
  // Z로 끝나는 시각은 세계 표준시다. 한국은 9시간 빠르다.
  it("한국 시간 자정에 날짜가 바뀐다", () => {
    expect(getToday(new Date("2026-12-17T14:59:59Z"))).toBe("2026-12-17");
    expect(getToday(new Date("2026-12-17T15:00:00Z"))).toBe("2026-12-18");
  });

  it("해가 바뀌는 날도 맞다", () => {
    expect(getToday(new Date("2026-12-31T15:00:00Z"))).toBe("2027-01-01");
  });
});

describe("날짜 표시", () => {
  it("올해가 아닐 때만 연도를 붙인다", () => {
    expect(formatDate("2026-12-19", "2026-12-17")).toBe("12월 19일");
    expect(formatDate("2027-01-03", "2026-12-17")).toBe("2027년 1월 3일");
  });
});
