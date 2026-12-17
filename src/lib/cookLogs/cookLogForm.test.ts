import { describe, expect, it } from "vitest";
import { readCookLogForm } from "./cookLogForm";

const TODAY = "2026-12-18";

function read(fields: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return readCookLogForm(form, TODAY);
}

describe("요리 기록 입력", () => {
  it("날짜만 있어도 되고, 별점을 고르지 않으면 비워 둔다", () => {
    expect(read({ cookedOn: "2026-12-18" })).toEqual({
      input: { cookedOn: "2026-12-18", rating: null, memo: "" },
      errors: null,
    });
  });

  it("적은 값을 모두 읽는다", () => {
    expect(read({ cookedOn: "2026-12-01", rating: "4", memo: " 덜 짜게 " }).input).toEqual({
      cookedOn: "2026-12-01",
      rating: 4,
      memo: "덜 짜게",
    });
  });

  it("오늘까지만 받고, 내일부터는 받지 않는다", () => {
    expect(read({ cookedOn: "2026-12-18" }).errors).toBeNull();
    expect(read({ cookedOn: "2026-12-19" }).errors?.cookedOn).toContain("아직 오지 않은 날");
    expect(read({ cookedOn: "2027-01-01" }).errors?.cookedOn).toContain("아직 오지 않은 날");
  });

  it("날짜를 비우면 고르도록 안내한다", () => {
    expect(read({ cookedOn: "" }).errors?.cookedOn).toBe("해 먹은 날짜를 골라 주세요.");
    expect(read({}).errors?.cookedOn).toBe("해 먹은 날짜를 골라 주세요.");
  });

  it.each(["2026-02-30", "1999-12-31", "어제"])("없는 날짜 %s은 받지 않는다", (cookedOn) => {
    expect(read({ cookedOn }).errors?.cookedOn).toBe("날짜를 다시 확인해 주세요.");
  });

  it.each(["1", "5"])("별점 %s은 받는다", (rating) => {
    expect(read({ cookedOn: TODAY, rating }).input?.rating).toBe(Number(rating));
  });

  it.each(["0", "6", "3.5", "-1", "별"])("별점 %s은 받지 않는다", (rating) => {
    expect(read({ cookedOn: TODAY, rating }).errors?.rating).toBeTruthy();
  });

  it("메모는 100자까지", () => {
    expect(read({ cookedOn: TODAY, memo: "가".repeat(100) }).errors).toBeNull();
    expect(read({ cookedOn: TODAY, memo: "가".repeat(101) }).errors?.memo).toContain("100자");
  });

  it("틀린 곳이 여러 개면 모두 알려 준다", () => {
    const { errors } = read({ cookedOn: "", rating: "9", memo: "가".repeat(101) });
    expect(Object.keys(errors ?? {})).toEqual(["cookedOn", "rating", "memo"]);
  });
});
