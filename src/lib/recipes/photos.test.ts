import { describe, expect, it } from "vitest";
import { pickCoverPhoto, toPhoto } from "./photos";

const MB = 1024 * 1024;
const URL = "https://www.foodsafetykorea.go.kr/a.jpg";

const photoAt = (path: string) => ({
  url: `https://www.foodsafetykorea.go.kr${path}`,
  isHeavy: false,
});
const OLD_SMALL = photoAt("/uploadimg/cook/10_00018_2.png");
const OLD_LARGE = photoAt("/uploadimg/cook/10_00018_1.png");
const NEW_DISH = photoAt("/uploadimg/20230306/20230306030743_1678082863061.jpg");
const NEW_INGREDIENTS = photoAt("/uploadimg/20230313/20230313010525_1678680325416.jpg");

describe("상세 화면 맨 위 사진 고르기", () => {
  it("새 레시피는 큰 사진 칸이 재료 사진이라, 목록의 완성 사진을 쓴다", () => {
    expect(pickCoverPhoto({ small: NEW_DISH, large: NEW_INGREDIENTS })).toBe(NEW_DISH);
  });

  it("예전 레시피의 목록 사진은 320px 작은판이라, 같은 사진의 큰판을 쓴다", () => {
    expect(pickCoverPhoto({ small: OLD_SMALL, large: OLD_LARGE })).toBe(OLD_LARGE);
  });

  it("예전 작은판이라도 큰 사진이 없으면 작은판을 쓴다", () => {
    expect(pickCoverPhoto({ small: OLD_SMALL, large: null })).toBe(OLD_SMALL);
  });

  it("목록 사진이 없으면 큰 사진을, 둘 다 없으면 null을 준다", () => {
    expect(pickCoverPhoto({ small: null, large: NEW_INGREDIENTS })).toBe(NEW_INGREDIENTS);
    expect(pickCoverPhoto({ small: null, large: null })).toBeNull();
  });
});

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
