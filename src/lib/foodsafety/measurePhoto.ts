const TIMEOUT_MS = 60_000;

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/** 사진 파일의 크기(바이트)를 알아낸다. 주소에 파일이 없으면 null이다. */
export async function measurePhoto(url: string, fetchPhoto: Fetch = fetch): Promise<number | null> {
  // 크기만 묻는 HEAD 요청은 서버가 405로 거절한다. 대신 첫 바이트만 달라고 하면 전체 크기를 함께 알려 준다.
  const response = await fetchPhoto(url, {
    headers: { range: "bytes=0-0" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`사진 서버가 HTTP ${response.status}로 답했습니다 (${url}).`);

  if (response.status === 206) {
    const total = Number(response.headers.get("content-range")?.split("/")[1]);
    if (!Number.isInteger(total)) throw new Error(`사진의 크기를 읽지 못했습니다 (${url}).`);
    return total;
  }
  // ecmFileView.do 주소는 일부만 달라는 요청을 무시하고 전체를 보내므로, 다 받아서 센다.
  return (await response.arrayBuffer()).byteLength;
}
