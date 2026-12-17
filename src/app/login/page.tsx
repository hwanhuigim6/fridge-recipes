import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KakaoLoginButton } from "@/components/KakaoLoginButton";
import { getLoginState } from "@/lib/auth/getLoginState";
import { toLoginMessage } from "@/lib/auth/loginError";
import { signInWithKakao } from "./actions";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto max-w-sm py-8">
      <h1 className="text-2xl font-bold">로그인</h1>
      <p className="mt-2 text-muted">
        카카오 계정으로 시작할 수 있어요. 동의 화면의 선택 항목은 동의하지 않아도 괜찮아요.
      </p>
      <Suspense>
        <LoginNotice searchParams={searchParams} />
      </Suspense>
      <form action={signInWithKakao} className="mt-6">
        <KakaoLoginButton />
      </form>
    </div>
  );
}

async function LoginNotice({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const login = await getLoginState();
  if (login.status === "signedIn") {
    return (
      <p className="mt-4 rounded-xl border border-line bg-paper px-4 py-3">
        이미 로그인되어 있어요.{" "}
        <Link href="/fridge" className="font-medium text-leaf underline underline-offset-2">
          내 냉장고 열기
        </Link>
      </p>
    );
  }

  const message = toLoginMessage((await searchParams).error);
  if (!message) return null;
  return (
    <p role="alert" className="mt-4 rounded-xl border border-line bg-paper px-4 py-3">
      {message}
    </p>
  );
}
