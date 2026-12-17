import { describe, expect, it } from "vitest";
import { describeExpiry, formatDate, getExpiryStatus, getToday, sortByExpiry } from "./expiry";

const useBy = (expiresOn: string | null) => ({ expiresOn, expiryKind: "use_by" as const });
const sellBy = (expiresOn: string | null) => ({ expiresOn, expiryKind: "sell_by" as const });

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

describe("기한 상태", () => {
  const today = "2026-12-17";

  it("당일은 아직 지나지 않았고, 다음 날부터 지난 것이다", () => {
    expect(getExpiryStatus(useBy("2026-12-17"), today)).toBe("soon");
    expect(describeExpiry(useBy("2026-12-17"), today)).toBe("D-day");
    expect(getExpiryStatus(useBy("2026-12-17"), "2026-12-18")).toBe("useByPassed");
    expect(describeExpiry(useBy("2026-12-17"), "2026-12-18")).toBe("소비기한 1일 지남");
  });

  it("3일 남으면 임박, 4일 남으면 여유", () => {
    expect(getExpiryStatus(useBy("2026-12-20"), today)).toBe("soon");
    expect(getExpiryStatus(useBy("2026-12-21"), today)).toBe("fresh");
    expect(describeExpiry(useBy("2026-12-21"), today)).toBe("D-4");
  });

  it("유통기한이 지난 것은 소비기한이 지난 것과 구분한다", () => {
    expect(getExpiryStatus(sellBy("2026-12-15"), today)).toBe("sellByPassed");
    expect(describeExpiry(sellBy("2026-12-15"), today)).toBe("유통기한 2일 지남");
  });

  it("날짜를 비우면 기한 없음", () => {
    expect(getExpiryStatus(useBy(null), today)).toBe("none");
    expect(describeExpiry(useBy(null), today)).toBe("기한 없음");
  });

  it("달과 해가 바뀌어도 날 수가 맞다", () => {
    expect(describeExpiry(useBy("2027-03-01"), "2027-02-28")).toBe("D-1");
    expect(describeExpiry(useBy("2028-03-01"), "2028-02-28")).toBe("D-2");
    expect(describeExpiry(useBy("2027-01-01"), "2026-12-31")).toBe("D-1");
  });
});

describe("날짜 표시", () => {
  it("올해가 아닐 때만 연도를 붙인다", () => {
    expect(formatDate("2026-12-19", "2026-12-17")).toBe("12월 19일");
    expect(formatDate("2027-01-03", "2026-12-17")).toBe("2027년 1월 3일");
  });
});

describe("정렬", () => {
  it("기한이 빠른 순서이고, 기한 없는 재료는 맨 뒤다", () => {
    const items = [
      { name: "소금", expiresOn: null },
      { name: "우유", expiresOn: "2026-12-20" },
      { name: "두부", expiresOn: "2026-12-15" },
      { name: "감자", expiresOn: null },
      { name: "달걀", expiresOn: "2026-12-20" },
    ];
    expect(sortByExpiry(items).map(({ name }) => name)).toEqual([
      "두부",
      "달걀",
      "우유",
      "감자",
      "소금",
    ]);
  });
});
