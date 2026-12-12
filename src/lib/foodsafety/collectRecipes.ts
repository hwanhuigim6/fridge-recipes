/**
 * 식품안전나라 "조리식품의 레시피 DB"(COOKRCP01)를 전부 받는다.
 *
 * 요청 주소에 인증키가 들어 있다. fetch가 던지는 오류와 응답 객체에는 주소가 담길 수 있어서,
 * 밖으로 내보내는 오류 메시지에는 원래 오류를 붙이지 않고 상태 코드와 결과 코드만 쓴다.
 */
const BASE_URL = "https://openapi.foodsafetykorea.go.kr/api";
const SERVICE_ID = "COOKRCP01";
const SUCCESS_CODE = "INFO-000";
/** 한 번에 1,000건을 넘기면 ERROR-336이 온다. */
const PAGE_SIZE = 1000;
const TIMEOUT_MS = 60_000;

export const SAMPLE_KEY = "sample";

export type RawRecipe = Record<string, string> & { RCP_SEQ: string };

type Page = { total: number; rows: RawRecipe[] };
type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export async function collectAllRecipes(
  apiKey: string,
  fetchPageFrom: Fetch = fetch,
): Promise<RawRecipe[]> {
  const first = await requestPage(apiKey, 1, fetchPageFrom);
  const rows = [...first.rows];

  for (let start = PAGE_SIZE + 1; start <= first.total; start += PAGE_SIZE) {
    const page = await requestPage(apiKey, start, fetchPageFrom);
    if (page.total !== first.total) {
      throw new Error(
        `받는 동안 전체 수가 바뀌었습니다 (${first.total} → ${page.total}). 다시 실행해 주세요.`,
      );
    }
    rows.push(...page.rows);
  }

  assertComplete(rows, first.total);
  return rows;
}

/** 샘플 키는 요청 범위와 상관없이 5건만 준다. 형식 확인용이라 전체 수와 비교하지 않는다. */
export async function collectSampleRecipes(fetchPageFrom: Fetch = fetch): Promise<RawRecipe[]> {
  const page = await requestPage(SAMPLE_KEY, 1, fetchPageFrom);
  return page.rows;
}

function assertComplete(rows: RawRecipe[], total: number) {
  const uniqueIds = new Set(rows.map((row) => row.RCP_SEQ)).size;
  if (rows.length !== total || uniqueIds !== total) {
    throw new Error(
      `받은 수가 맞지 않습니다 (전체 ${total}, 받은 수 ${rows.length}, 고유 번호 ${uniqueIds}).`,
    );
  }
}

async function requestPage(apiKey: string, start: number, fetchPageFrom: Fetch): Promise<Page> {
  const range = `${start}/${start + PAGE_SIZE - 1}`;
  const url = `${BASE_URL}/${encodeURIComponent(apiKey)}/${SERVICE_ID}/json/${range}`;

  let response: Response;
  try {
    response = await fetchPageFrom(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new Error(`식품안전나라에 연결하지 못했습니다 (${range}). 인터넷 연결을 확인해 주세요.`);
  }
  if (!response.ok) {
    throw new Error(`식품안전나라가 오류로 답했습니다 (${range}, HTTP ${response.status}).`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(`식품안전나라의 답이 JSON이 아닙니다 (${range}). 잠시 뒤 다시 실행해 주세요.`);
  }
  return readPage(body, range);
}

function readPage(body: unknown, range: string): Page {
  const result = (body as Record<string, unknown> | null)?.[SERVICE_ID] as
    | { total_count?: string; row?: RawRecipe[]; RESULT?: { CODE?: string } }
    | undefined;

  // 틀린 인증키도 HTTP 200으로 오므로 결과 코드를 꼭 본다.
  const code = result?.RESULT?.CODE ?? "결과 코드 없음";
  if (code !== SUCCESS_CODE) {
    throw new Error(`식품안전나라가 요청을 거절했습니다 (${range}, ${code}). ${adviceFor(code)}`);
  }

  const total = Number(result?.total_count);
  if (!Number.isInteger(total) || total <= 0 || !Array.isArray(result?.row)) {
    throw new Error(`응답에 레시피 목록이 없습니다 (${range}).`);
  }
  return { total, rows: result.row };
}

function adviceFor(code: string): string {
  switch (code) {
    case "INFO-100":
      return "인증키가 맞는지 확인해 주세요.";
    case "INFO-110":
    case "INFO-120":
      return "식품안전나라에서 '조리식품의 레시피 DB' 이용신청을 했는지 확인해 주세요.";
    case "INFO-320":
    case "ERROR-503":
      return "호출 횟수 제한에 걸렸습니다. 한 시간 뒤 다시 실행해 주세요.";
    default:
      return "식품안전나라 안내 페이지의 메시지 코드 표를 확인해 주세요.";
  }
}
