import { describe, expect, it } from "vitest";
import { readFridgeItemForm } from "./fridgeItemForm";

function read(fields: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return readFridgeItemForm(form);
}

describe("냉장고 재료 입력", () => {
  it("이름만 있어도 되고, 기한 종류는 소비기한이 기본이다", () => {
    expect(read({ name: "  다진   마늘 ", expiresOn: "", memo: "" })).toEqual({
      input: { name: "다진 마늘", expiresOn: null, expiryKind: "use_by", memo: "" },
      errors: null,
    });
  });

  it("적은 값을 모두 읽는다", () => {
    const fields = { name: "우유", expiresOn: "2026-12-19", expiryKind: "sell_by", memo: " 반 남음 " };
    expect(read(fields).input).toEqual({
      name: "우유",
      expiresOn: "2026-12-19",
      expiryKind: "sell_by",
      memo: "반 남음",
    });
  });

  it.each(["", "   ", "다진", "(유기농)"])("재료가 없는 이름 %j은 받지 않는다", (name) => {
    expect(read({ name }).errors?.name).toContain("재료 이름을 적어 주세요");
  });

  it("여러 재료를 한 번에 적으면 하나씩 넣도록 안내한다", () => {
    expect(read({ name: "두부, 달걀" }).errors?.name).toBe("재료는 하나씩 넣어 주세요.");
  });

  it("이름은 30자까지", () => {
    expect(read({ name: "가".repeat(30) }).errors).toBeNull();
    expect(read({ name: "가".repeat(31) }).errors?.name).toContain("30자");
  });

  it("메모는 100자까지이고, 그림 문자도 한 글자로 센다", () => {
    expect(read({ name: "두부", memo: "🥚".repeat(100) }).errors).toBeNull();
    expect(read({ name: "두부", memo: "가".repeat(101) }).errors?.memo).toContain("100자");
  });

  it.each(["2026-02-30", "2026-13-01", "0026-12-17", "내일", "2026-12-17T00:00"])(
    "없는 날짜 %s은 받지 않는다",
    (expiresOn) => {
      expect(read({ name: "두부", expiresOn }).errors?.expiresOn).toBeTruthy();
    },
  );

  it("2월 29일은 윤년에만 받는다", () => {
    expect(read({ name: "두부", expiresOn: "2028-02-29" }).errors).toBeNull();
    expect(read({ name: "두부", expiresOn: "2027-02-29" }).errors).not.toBeNull();
  });

  it("틀린 곳이 여러 개면 모두 알려 준다", () => {
    const { errors } = read({ name: "", expiresOn: "x", memo: "가".repeat(101) });
    expect(Object.keys(errors ?? {})).toEqual(["name", "expiresOn", "memo"]);
  });
});
