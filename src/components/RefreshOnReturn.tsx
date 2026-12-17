"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * 다른 앱이나 탭에 갔다가 돌아오면 냉장고를 다시 불러온다.
 * 화면을 켜 둔 채 날짜가 바뀌었거나, 다른 기기에서 재료를 고쳤을 수 있다.
 */
export function RefreshOnReturn() {
  const router = useRouter();

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") router.refresh();
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [router]);

  return null;
}
