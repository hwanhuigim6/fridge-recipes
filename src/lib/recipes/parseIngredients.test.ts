import { describe, expect, it } from "vitest";
import { parseIngredients } from "./parseIngredients";

function names(raw: string) {
  return parseIngredients(raw).ingredients.map((item) => item.name);
}

describe("재료 하나 나누기", () => {
  it.each([
    ["연두부 75g(3/4모)", { name: "연두부", amount: "75g(3/4모)" }],
    ["참깨 약간", { name: "참깨", amount: "약간" }],
    ["실고추약간", { name: "실고추", amount: "약간" }],
    ["두부 ⅓모", { name: "두부", amount: "⅓모" }],
    ["양파(10g)", { name: "양파", amount: "10g" }],
    ["콩(백태, 5g)", { name: "콩", note: "백태", amount: "5g" }],
    ["황태(채) 15g(10개)", { name: "황태(채)", amount: "15g(10개)" }],
    ["들깨가루 10g(2작은술", { name: "들깨가루", amount: "10g(2작은술" }],
    ["2가지색 파프리카 20g", { name: "2가지색 파프리카", amount: "20g" }],
    ["두 가지 색 파프리카(각 15g씩)", { name: "두 가지 색 파프리카", amount: "각 15g씩" }],
    ["알룰로스① 56g", { name: "알룰로스", amount: "56g" }],
    ["3배 식초 0.5g", { name: "3배 식초", amount: "0.5g" }],
    ["설탕기호에따라", { name: "설탕", amount: "기호에따라" }],
    ["파프리카(빨강, 노랑) 각 7g", { name: "파프리카(빨강, 노랑)", amount: "각 7g" }],
  ])("%s", (raw, expected) => {
    expect(parseIngredients(raw).ingredients).toEqual([
      { note: null, group: null, ...expected },
    ]);
  });

  it("분량이 없는 재료도 쉼표로 나뉘어 있으면 재료로 둔다", () => {
    expect(names("국물용 멸치 5g, 표고버섯 기둥")).toEqual(["국물용 멸치", "표고버섯 기둥"]);
  });

  it("괄호 안에서 줄이 바뀌어도 한 재료로 읽는다", () => {
    const { ingredients } = parseIngredients("빵가루 30g(2큰\n술), 꿀 15g");
    expect(ingredients.map((item) => item.amount)).toEqual(["30g(2큰술)", "15g"]);
  });
});

describe("쉼표가 빠진 글", () => {
  it.each([
    ["3086번", "계란 32.5g 후추 0.1g"],
    ["268번", "계란(3g) 후추(10g)"],
    ["125번", "계란 30g(2개) 후추 10g"],
    ["821번", "계란 2g. 후추 1g"],
    ["881번", "계란 0.1g후추 5g"],
  ])("%s: %s", (_, raw) => {
    expect(names(raw)).toEqual(["계란", "후추"]);
  });

  it("소제목도 함께 이어져 있으면 소제목까지 나눈다 (313번)", () => {
    expect(parseIngredients("방울토마토(20g) 소스 통계피(20g), 생강(10g)").ingredients).toMatchObject([
      { group: null, name: "방울토마토" },
      { group: "소스", name: "통계피" },
      { group: "소스", name: "생강" },
    ]);
  });

  it.each([
    ["감자 1개(50g)", "1개(50g)"],
    ["양파 1cm 정사각형 14g", "1cm 정사각형 14g"],
    ["다시마 사방 10cm 1장", "사방 10cm 1장"],
    ["물녹말(녹말 10g, 물 10g)", "녹말 10g, 물 10g"],
  ])("한 재료의 분량은 나누지 않는다: %s", (raw, amount) => {
    expect(parseIngredients(raw).ingredients.map((item) => item.amount)).toEqual([amount]);
  });
});

describe("소제목", () => {
  it.each([
    ["기호와 콜론", "·양념장 : 저염간장 3g(2/3작은술)", "양념장", "저염간장"],
    ["빼기표와 콜론", "- 양념장 : 고춧가루(20g)", "양념장", "고춧가루"],
    ["콜론 뒤에서 줄 바꿈", "●오이무침 :\n오이 70g(1/3개)", "오이무침", "오이"],
    ["기호만", "●주재료\n실곤약 440g", "주재료", "실곤약"],
    ["기호 없음", "배합초\n식초 20g", "배합초", "식초"],
    ["꺾쇠", "주재료 > 크림치즈 90g", "주재료", "크림치즈"],
    ["두 글자를 띄어 씀", "반 죽 > 바나나 175g", "반죽", "바나나"],
    ["재료 앞에 붙음", "육수 물(250g)", "육수", "물"],
    ["여러 단어가 붙음", "고기 삶는 재료 양파(15g)", "고기 삶는 재료", "양파"],
    ["대괄호", "[주재료] 현미(60g)", "주재료", "현미"],
    ["소괄호", "(반죽재료) 강력분 290g", "반죽재료", "강력분"],
    ["소제목에 분량이 붙음", "- 육수(100g) : 조개(30g)", "육수", "조개"],
  ])("%s", (_, raw, group, name) => {
    const [first] = parseIngredients(raw).ingredients;
    expect(first).toMatchObject({ group, name });
  });

  it("줄 중간의 꺾쇠 소제목도 나눈다", () => {
    const { ingredients } = parseIngredients("크림치즈 > 소금 1g, 초코크림 > 아몬드가루 85g");
    expect(ingredients).toMatchObject([
      { group: "크림치즈", name: "소금" },
      { group: "초코크림", name: "아몬드가루" },
    ]);
  });

  it.each([
    ["[소스소개] (849번)", "양송이버섯 9g [소스소개] 소스:양파 6g"],
    ["닫는 괄호가 빠짐 (808번)", "양송이버섯 9g [소스소개 소스:양파 6g"],
    ["빼기표 (677번)", "양송이버섯 9g - 소스 : 양파 6g"],
    ["줄 바꿈 태그 (835번)", "양송이버섯 9g<br /> 소스:양파 6g"],
    ["기호 없음 (786번)", "양송이버섯 9g  소스:양파 6g"],
    ["단위 없음 (752번)", "양송이버섯 9 소스: 양파 6"],
    ["분량이 괄호 안에 있음 (779번)", "양송이버섯(9g) 소스: 양파(6g)"],
  ])("앞 재료의 분량 뒤에 이어진 소제목을 나눈다: %s", (_, raw) => {
    expect(parseIngredients(raw).ingredients).toMatchObject([
      { name: "양송이버섯", group: null },
      { name: "양파", group: "소스" },
    ]);
  });

  it.each(["[1인분]조선부추 50g", "1인분 기준<br>\n조선부추 50g", "[ 2인분 ] 조선부추(50g)"])(
    "몇 인분인지 적은 말은 뺀다: %s",
    (raw) => {
      expect(parseIngredients(raw)).toMatchObject({
        ingredients: [{ name: "조선부추", group: null }],
        problems: [],
      });
    },
  );

  it("직접 만드는 소스는 재료에서 뺀다 (89번)", () => {
    const raw = "그린매쉬드포테이토\n감자 80g, 시금치우유 소스 5g\n시금치우유 소스\n시금치 10g, 우유 10g";
    expect(names(raw)).toEqual(["감자", "시금치", "우유"]);
  });

  it("자기 소제목과 이름이 같은 재료는 둔다 (13번)", () => {
    expect(names("잡곡밥\n잡곡밥 140g(2/3공기)\n곰취쌈\n곰취 30g")).toEqual(["잡곡밥", "곰취"]);
  });
});

describe("확인이 필요한 글 알리기", () => {
  it("문제가 없으면 비어 있다", () => {
    expect(parseIngredients("두부 10g, 양파(10g)").problems).toEqual([]);
  });

  it.each(["다진 마늘(1.5g), 파(2g)", "민들레 잎 40g, 비트 5g"])("띄어 쓴 이름은 소제목으로 의심하지 않는다: %s", (raw) => {
    expect(parseIngredients(raw).problems).toEqual([]);
  });

  it.each([
    ["이름이 비었음", "두부 10g, 20g"],
    ["분량이 없음", "두부 10g, 표고버섯 기둥"],
    ["소제목이 붙었을 수 있음", "저염재래된장 콩(백태, 5g), 된장(10g)"],
    ["분량에 다른 재료가 섞였을 수 있음", "마늘(20g)m 적양배추(20g), 양파(20g)"],
    ["재료를 하나도 찾지 못함", ""],
  ])("%s", (problem, raw) => {
    expect(parseIngredients(raw).problems.join()).toContain(problem);
  });
});
