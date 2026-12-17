"use client";

import { useFormStatus } from "react-dom";

export function KakaoLoginButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-kakao font-bold text-black/85 hover:brightness-95 disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" className="size-5 fill-black" aria-hidden="true">
        <path d="M12 3C6.48 3 2 6.54 2 10.9c0 2.82 1.88 5.3 4.7 6.7l-.96 3.56c-.09.32.27.57.55.39l4.2-2.8c.49.05 1 .08 1.51.08 5.52 0 10-3.54 10-7.93S17.52 3 12 3Z" />
      </svg>
      {pending ? "카카오로 이동하는 중…" : "카카오 로그인"}
    </button>
  );
}
