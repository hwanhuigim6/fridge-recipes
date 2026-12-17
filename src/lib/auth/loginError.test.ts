import { describe, expect, it } from "vitest";
import { toLoginError, toLoginMessage } from "./loginError";

describe("toLoginError", () => {
  it("동의 화면에서 취소하면 cancelled", () => {
    const params = new URLSearchParams("error=access_denied&error_description=User+denied+access");
    expect(toLoginError(params)).toBe("cancelled");
  });

  it("그 밖의 오류나 빈 값은 failed", () => {
    expect(toLoginError(new URLSearchParams("error=server_error"))).toBe("failed");
    expect(toLoginError(new URLSearchParams())).toBe("failed");
  });
});

describe("toLoginMessage", () => {
  it("아는 값만 문구로 바꾼다", () => {
    expect(toLoginMessage("cancelled")).toContain("다시 시도");
    expect(toLoginMessage("unavailable")).toContain("지금은 로그인할 수 없어요");
  });

  it("주소에 다른 값을 적어도 화면에 나오지 않는다", () => {
    expect(toLoginMessage("아무 문구")).toBeNull();
    expect(toLoginMessage("toString")).toBeNull();
    expect(toLoginMessage(["failed", "failed"])).toBeNull();
    expect(toLoginMessage(undefined)).toBeNull();
  });
});
