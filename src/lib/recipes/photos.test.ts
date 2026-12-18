import { describe, expect, it } from "vitest";
import { toPhoto } from "./photos";

const MB = 1024 * 1024;
const URL = "https://www.foodsafetykorea.go.kr/a.jpg";

describe("사진 주소를 앱의 사진으로 바꾸기", () => {
  it("http 주소를 https로 바꾸고, 그 주소의 크기를 찾는다", () => {
    const photo = toPhoto(" http://www.foodsafetykorea.go.kr/a.jpg ", { [URL]: 43 * MB });
    expect(photo).toEqual({ url: URL, isHeavy: true });
  });

  it.each([
    ["1MB는 무겁지 않다", MB, false],
    ["1MB를 넘으면 무겁다", MB + 1, true],
    ["파일이 없으면 줄이지 않는다", null, false],
  ])("%s", (_, bytes, isHeavy) => {
    expect(toPhoto(URL, { [URL]: bytes })?.isHeavy).toBe(isHeavy);
  });

  it("주소가 비어 있으면 null이다", () => {
    expect(toPhoto("", {})).toBeNull();
    expect(toPhoto(undefined, {})).toBeNull();
  });
});
