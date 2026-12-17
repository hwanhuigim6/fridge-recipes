import { describe, expect, it } from "vitest";
import { readSupabaseConfig } from "./config";

const URL = "https://exampleproject.supabase.co";
const KEY = "sb_publishable_example";

describe("readSupabaseConfig", () => {
  it("주소와 공개 키를 읽는다", () => {
    expect(readSupabaseConfig({ SUPABASE_URL: URL, SUPABASE_PUBLISHABLE_KEY: KEY })).toEqual({
      url: URL,
      publishableKey: KEY,
    });
  });

  it("앞뒤 공백과 주소 끝의 /는 무시한다", () => {
    expect(
      readSupabaseConfig({ SUPABASE_URL: ` ${URL}/ `, SUPABASE_PUBLISHABLE_KEY: `${KEY}\n` }),
    ).toEqual({ url: URL, publishableKey: KEY });
  });

  it("둘 다 없거나 비어 있으면 null", () => {
    expect(readSupabaseConfig({})).toBeNull();
    expect(readSupabaseConfig({ SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "" })).toBeNull();
  });

  it.each([
    ["주소 뒤에 경로가 붙음", `${URL}/rest/v1`, KEY],
    ["https가 아님", "http://exampleproject.supabase.co", KEY],
    ["주소가 빠짐", undefined, KEY],
  ])("주소가 잘못되면 멈춘다: %s", (_, url, key) => {
    expect(() =>
      readSupabaseConfig({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key }),
    ).toThrow("SUPABASE_URL");
  });

  it.each([
    ["secret 키", "sb_secret_example"],
    ["키가 빠짐", undefined],
  ])("공개 키가 아니면 멈추고, 값은 오류에 넣지 않는다: %s", (_, key) => {
    const read = () => readSupabaseConfig({ SUPABASE_URL: URL, SUPABASE_PUBLISHABLE_KEY: key });
    expect(read).toThrow("SUPABASE_PUBLISHABLE_KEY");
    expect(read).not.toThrow("sb_secret_example");
  });
});
