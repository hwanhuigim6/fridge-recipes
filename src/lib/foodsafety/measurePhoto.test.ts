import { describe, expect, it, vi } from "vitest";
import { measurePhoto } from "./measurePhoto";

const URL = "https://example.com/photo.jpg";

function answer(body: BodyInit | null, init: ResponseInit) {
  return vi.fn().mockResolvedValue(new Response(body, init));
}

describe("사진 크기 알아내기", () => {
  it("첫 바이트만 받고 전체 크기를 읽는다", async () => {
    const headers = { "content-range": "bytes 0-0/45404160" };
    const fetchPhoto = answer("a", { status: 206, headers });
    expect(await measurePhoto(URL, fetchPhoto)).toBe(45404160);
    expect(fetchPhoto.mock.calls[0][1].headers).toEqual({ range: "bytes=0-0" });
  });

  it("서버가 전체를 보내면 받은 양을 센다", async () => {
    expect(await measurePhoto(URL, answer("12345", { status: 200 }))).toBe(5);
  });

  it("파일이 없으면 0이 아니라 null이다", async () => {
    expect(await measurePhoto(URL, answer(null, { status: 404 }))).toBeNull();
  });

  it.each([
    ["서버 오류", answer(null, { status: 500 }), "HTTP 500"],
    [
      "전체 크기를 알려 주지 않음",
      answer("a", { status: 206, headers: { "content-range": "bytes 0-0/*" } }),
      "크기를 읽지 못했습니다",
    ],
  ])("%s → 오류", async (_, fetchPhoto, expected) => {
    await expect(measurePhoto(URL, fetchPhoto)).rejects.toThrow(expected);
  });
});
