import type { Metadata } from "next";
import { IBM_Plex_Sans_KR } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/AccountMenu";
import { BottomTabs, HeaderNav } from "@/components/MainNav";
import { recipeFile } from "@/data/recipeFile";
import "./globals.css";

const plex = IBM_Plex_Sans_KR({
  weight: ["400", "500", "700"],
  variable: "--font-plex",
  display: "swap",
  // 한글 글꼴은 여러 조각으로 나뉘어 있어, 미리 받지 않고 화면에 쓰인 조각만 받는다.
  preload: false,
});

const SOURCE_URL =
  "https://www.foodsafetykorea.go.kr/api/openApiInfo.do?menu_grp=MENU_GRP31&menu_no=661&show_cnt=10&start_idx=1&svc_no=COOKRCP01";

export const metadata: Metadata = {
  title: { default: "Cookable · 냉장고 재료로 찾는 레시피", template: "%s · Cookable" },
  description: "냉장고에 있는 재료로 만들 수 있는 요리를 찾아 주는 서비스",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={plex.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <header className="border-b border-line bg-paper">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5">
            <Link href="/" className="shrink-0 text-lg font-bold">
              Cookable
            </Link>
            <Suspense>
              <HeaderNav />
            </Suspense>
            <Suspense>
              <AccountMenu />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">{children}</main>
        {/* 휴대폰에서는 아래쪽 메뉴에 가리지 않게 그만큼 띄운다. */}
        <footer className="mb-[calc(3.5rem+env(safe-area-inset-bottom))] border-t border-line text-sm text-muted sm:mb-0">
          <div className="mx-auto max-w-5xl px-5 py-6">
            레시피와 사진:{" "}
            <a href={SOURCE_URL} className="underline underline-offset-2 hover:text-ink">
              식품의약품안전처 조리식품의 레시피 DB
            </a>
            <br />
            레시피 기준일 {recipeFile.collectedOn}
          </div>
        </footer>
        <Suspense>
          <BottomTabs />
        </Suspense>
      </body>
    </html>
  );
}
