/** 화면에서 출처로 연결하는 글. 2026-12-17에 모두 열어서 내용을 확인했다. */
export type Source = { label: string; url: string };

/** 먹지 않고 쓰는 방법 */
export type ReuseIdea = { title: string; how: string; caution: string; source: Source };

export type Disposal = { how: string; source: Source };

// 표의 재료 이름은 모두 표준명(toIngredientKey의 결과)으로 적는다.
type Rule<T> = T & { names: string[] };

const SEOUL: Source = { label: "서울시", url: "https://mediahub.seoul.go.kr/archives/2004122" };
const PAJU: Source = {
  label: "파주시",
  url: "https://www.paju.go.kr/www/www_02/environment/environment_05/environment_05_01/environment_05_01_06.jsp",
};
const KOREA_KR: Source = {
  label: "정책브리핑",
  url: "https://www.korea.kr/multi/visualNewsView.do?newsId=148879970",
};

/**
 * 기한이 지난 재료에 쓴다고 적힌 글이 있는 것만 넣는다. 녹차("우려낸 티백")와 맥주("김빠진 맥주")는
 * 기한이 지난 것을 다룬 글이 아니어서 넣지 않았다.
 */
export const REUSE_IDEAS: Rule<ReuseIdea>[] = [
  {
    names: ["우유"],
    title: "가죽 가방과 신발 닦기",
    how: "마른 천에 조금만 묻혀 닦고, 마른 천으로 한 번 더 닦아요.",
    caution: "얼룩이 남을 수 있으니 안 보이는 곳에 먼저 발라 보세요. 덩어리졌으면 쓰지 마세요.",
    source: { label: "위키트리", url: "https://www.wikitree.co.kr/articles/1127023" },
  },
  {
    names: ["밀가루", "박력분", "강력분"],
    title: "프라이팬 기름 닦기",
    how: "불을 끄고 팬이 식은 뒤 한두 숟가락 뿌려요. 1분쯤 지나 뭉치면 키친타월로 닦아 내요.",
    // 글에는 없지만, 공중에 날린 가루는 불이 붙을 수 있다.
    caution: "뜨거운 팬이나 불 가까이에서는 뿌리지 마세요.",
    source: { label: "코메디닷컴", url: "https://kormedi.com/2832957" },
  },
  {
    names: ["부침가루"],
    title: "프라이팬 기름 닦기",
    how: "불을 끄고 팬이 식은 뒤 뿌려서 키친타월로 문질러요. 뭉친 가루는 키친타월로 닦아 내요.",
    caution: "뜨거운 팬이나 불 가까이에서는 뿌리지 마세요. 눅눅하게 굳었으면 쓰지 마세요.",
    source: { label: "코메디닷컴", url: "https://kormedi.com/2822465" },
  },
  {
    names: ["식용유"],
    title: "스티커 자국 지우기",
    how: "자국에 발라 두었다가 불으면 천이나 수세미로 문질러 닦아요.",
    caution: "종이나 천에는 기름 얼룩이 남으니 유리나 금속에만 쓰세요.",
    source: { label: "위키트리", url: "https://www.wikitree.co.kr/articles/1109801" },
  },
  {
    names: ["식초"],
    title: "수도꼭지 물때 닦기",
    how: "키친타월에 적셔 수도꼭지를 감싸 두었다가 30분 뒤 물로 헹궈요.",
    caution: "락스와 섞이면 독한 가스가 나오니 절대 함께 쓰지 마세요. 대리석에는 쓰지 마세요.",
    source: { label: "위키트리", url: "https://www.wikitree.co.kr/articles/1141494" },
  },
  {
    names: ["마요네즈"],
    title: "병에 남은 스티커 자국 떼기",
    how: "자국에 바르고 5분쯤 뒤에 닦아 내요.",
    caution: "기름기가 남으니 주방세제로 한 번 더 닦으세요.",
    source: { label: "GQ 코리아", url: "https://www.gqkorea.co.kr/?p=326177" },
  },
  {
    names: ["케첩"],
    title: "검게 변한 냄비 닦기",
    how: "얼룩에 바르고 15~20분 뒤에 닦아 내요.",
    caution: "당분이 남으면 끈적이니 물에 적신 행주로 꼭 다시 닦으세요.",
    source: { label: "코메디닷컴", url: "https://kormedi.com/2784294/" },
  },
  {
    names: ["식빵"],
    title: "김치냉장고 냄새 줄이기",
    how: "마른 식빵 한 조각을 접시에 올려 넣어 두고, 2~3일마다 바꿔요.",
    caution: "김치나 다른 음식에 닿지 않게 두고, 곰팡이가 보이면 바로 버리세요.",
    source: { label: "위키트리", url: "https://www.wikitree.co.kr/articles/1105805" },
  },
  {
    names: ["커피", "커피가루", "커피믹스", "믹스커피", "인스턴트커피"],
    title: "신발장 냄새 줄이기",
    how: "커피가루만 다시백이나 천 주머니에 담아 넣어 두어요.",
    caution: "설탕과 프림은 눅눅해지면 곰팡이가 생기니 꼭 골라내세요.",
    source: { label: "코메디닷컴", url: "https://kormedi.com/2822465" },
  },
];

export const DEFAULT_DISPOSAL: Disposal = {
  how: "포장을 벗기고 물기를 뺀 뒤 음식물 쓰레기로 버려요.",
  source: SEOUL,
};

export const DISPOSAL_RULES: Rule<Disposal>[] = [
  {
    names: ["식용유", "올리브유", "참기름", "들기름", "고추기름"],
    how: "배수구에 붓지 마세요. 조금이면 휴지나 신문지에 흡수시켜 일반 쓰레기로, 많으면 폐식용유 수거함에 버려요.",
    source: PAJU,
  },
  {
    // 글은 "우유처럼 상한 액체"라고만 적었다. 흐르는 소스도 같은 방법으로 안내한다.
    names: [
      "우유", "두유", "생크림", "요거트", "식초", "간장", "국간장", "맛간장", "맛술", "청주", "케첩", "마요네즈", "굴소스",
      "토마토소스",
    ],
    how: "배수구에 붓지 말고, 신문지나 키친타월에 흡수시켜 일반 쓰레기로 버려요.",
    source: { label: "위키트리", url: "https://www.wikitree.co.kr/articles/1101634" },
  },
  {
    names: ["밀가루", "박력분", "강력분", "부침가루", "튀김가루", "전분"],
    how: "음식물 쓰레기로 버려요. 배수구에 흘리면 반죽처럼 뭉쳐서 막힐 수 있어요.",
    source: KOREA_KR,
  },
  {
    names: ["고춧가루", "커피", "커피가루", "커피믹스", "믹스커피", "인스턴트커피"],
    how: "일반 쓰레기로 버려요.",
    source: KOREA_KR,
  },
  {
    names: ["김치", "백김치", "묵은지"],
    how: "소금기가 많으니 물에 헹궈 물기를 뺀 뒤 음식물 쓰레기로 버려요.",
    source: SEOUL,
  },
  {
    // 서울시는 헹궈서 음식물로, 정책브리핑과 금천구는 일반 쓰레기로 안내한다.
    names: ["고추장", "된장", "쌈장"],
    how: "물에 헹궈 음식물 쓰레기로 버리는 곳도 있고, 일반 쓰레기로 버리는 곳도 있어요.",
    source: SEOUL,
  },
  {
    names: ["달걀", "메추리알"],
    how: "껍데기는 일반 쓰레기로, 내용물은 음식물 쓰레기로 버려요.",
    source: SEOUL,
  },
  {
    names: ["양파", "마늘", "생강", "옥수수"],
    how: separate("껍질은"),
    source: SEOUL,
  },
  {
    names: ["대파", "쪽파", "실파", "미나리"],
    how: separate("뿌리는"),
    source: SEOUL,
  },
  {
    names: [
      "소고기", "돼지고기", "닭고기", "오리고기", "닭다리", "닭날개", "소갈비", "돼지갈비", "생선", "고등어", "갈치", "조기",
      "삼치", "꽁치", "연어",
    ],
    how: separate("뼈는"),
    source: SEOUL,
  },
  {
    names: [
      "조개", "바지락", "모시조개", "홍합", "굴", "전복", "꼬막", "소라", "가리비", "새우", "게", "꽃게", "호두", "밤",
      "땅콩", "파인애플",
    ],
    how: separate("껍데기는"),
    source: SEOUL,
  },
  {
    names: ["복숭아", "살구", "자두", "감", "단감", "홍시"],
    how: separate("씨는"),
    source: SEOUL,
  },
];

function separate(part: string): string {
  return `${part} 일반 쓰레기로, 나머지는 물기를 빼서 음식물 쓰레기로 버려요.`;
}
