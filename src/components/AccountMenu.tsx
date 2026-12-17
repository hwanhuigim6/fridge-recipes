import Link from "next/link";
import { signOut } from "@/app/login/actions";
import { getLoginState } from "@/lib/auth/getLoginState";

export async function AccountMenu() {
  const login = await getLoginState();

  if (login.status === "unknown") {
    return <p className="text-sm text-muted">로그인 상태를 확인하지 못했어요</p>;
  }
  if (login.status === "signedOut") {
    return (
      <Link href="/login" className="-mr-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-ice">
        로그인
      </Link>
    );
  }
  return (
    <div className="-mr-3 flex min-w-0 items-center gap-1">
      <span className="truncate text-sm">{login.name}</span>
      <form action={signOut} className="shrink-0">
        <button type="submit" className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-ice">
          로그아웃
        </button>
      </form>
    </div>
  );
}
