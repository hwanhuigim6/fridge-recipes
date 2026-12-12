import { describe, expect, it, vi } from "vitest";
import { collectAllRecipes, collectSampleRecipes, type RawRecipe } from "./collectRecipes";

const SECRET = "my-secret-key";

function rows(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, i) => ({ RCP_SEQ: String(from + i) }) as RawRecipe);
}

function page(total: number | string, row: RawRecipe[], code = "INFO-000") {
  return Response.json({ COOKRCP01: { total_count: String(total), row, RESULT: { CODE: code } } });
}

async function errorMessage(promise: Promise<unknown>) {
  const error = await promise.then(
    () => null,
    (reason: unknown) => reason as Error,
  );
  expect(error).toBeInstanceOf(Error);
  // 메시지뿐 아니라 오류 객체 전체에 키가 없어야 한다.
  expect(JSON.stringify(error, Object.getOwnPropertyNames(error))).not.toContain(SECRET);
  return error!.message;
}

describe("전체 레시피 받기", () => {
  it("1,000건씩 나눠 모두 받는다", async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page(1156, rows(1, 1000)))
      .mockResolvedValueOnce(page(1156, rows(1001, 1156)));

    expect(await collectAllRecipes(SECRET, fetchPage)).toHaveLength(1156);
    expect(fetchPage.mock.calls.map(([url]) => url.split("/json/")[1])).toEqual([
      "1/1000",
      "1001/2000",
    ]);
  });

  it.each([
    ["덜 받음", [page(3, rows(1, 2))], "받은 수 2"],
    ["번호가 겹침", [page(2, [...rows(1, 1), ...rows(1, 1)])], "고유 번호 1"],
    ["도중에 전체 수가 바뀜", [page(1156, rows(1, 1000)), page(1157, rows(1001, 1157))], "1156 → 1157"],
    ["틀린 인증키는 HTTP 200으로 옴", [page("", [], "INFO-100")], "INFO-100"],
    ["이용신청을 하지 않음", [page("", [], "INFO-110")], "이용신청"],
    ["HTTP 오류", [new Response("", { status: 500 })], "HTTP 500"],
    ["JSON이 아님", [new Response("<html>점검 중</html>")], "JSON이 아닙니다"],
    ["형식이 다름", [Response.json({})], "결과 코드 없음"],
  ])("%s → 오류", async (_, responses, expected) => {
    const fetchPage = vi.fn();
    responses.forEach((response) => fetchPage.mockResolvedValueOnce(response));
    expect(await errorMessage(collectAllRecipes(SECRET, fetchPage))).toContain(expected);
  });

  it("연결 오류에 주소가 들어 있어도 키를 내보내지 않는다", async () => {
    const fetchPage = vi.fn((url: string) => Promise.reject(new TypeError(`Failed to parse ${url}`)));
    expect(await errorMessage(collectAllRecipes(SECRET, fetchPage))).toContain("연결하지 못했습니다");
  });
});

it("샘플은 전체 수와 비교하지 않는다", async () => {
  const fetchPage = vi.fn().mockResolvedValueOnce(page(1156, rows(1, 5)));
  expect(await collectSampleRecipes(fetchPage)).toHaveLength(5);
});
