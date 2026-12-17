"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  {
    href: "/",
    label: "홈",
    icon: "M3.5 10.5 12 3.5l8.5 7V20a.5.5 0 0 1-.5.5h-5V14H9v6.5H4a.5.5 0 0 1-.5-.5Z",
  },
  {
    href: "/recipes",
    label: "레시피",
    icon: "M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3Zm3.5 4h7m-7 4h7M5 16.5a3 3 0 0 1 3-2h11",
  },
  {
    href: "/fridge",
    label: "냉장고",
    icon: "M6.5 3.5h11a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Zm-1 6.5h13M9 6v1.5M9 13v3",
  },
  {
    href: "/me",
    label: "내 요리",
    icon: "M6.5 4h11v16L12 16l-5.5 4Z",
  },
];

/** 넓은 화면에서 위쪽에 두는 메뉴. 홈은 왼쪽 서비스 이름이 대신한다. */
export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="주 메뉴" className="mr-auto ml-4 hidden gap-1 sm:flex">
      {TABS.slice(1).map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={isCurrent(pathname, href) ? "page" : undefined}
          className="rounded-lg px-3 py-2 text-muted hover:bg-ice aria-[current=page]:font-bold aria-[current=page]:text-ink"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** 휴대폰에서 엄지가 닿는 아래쪽에 두는 메뉴 */
export function BottomTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="주 메뉴"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] sm:hidden"
    >
      <ul className="flex">
        {TABS.map(({ href, label, icon }) => (
          <li key={href} className="flex-1">
            <Link
              href={href}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
              className="flex h-14 flex-col items-center justify-center gap-0.5 text-xs text-muted aria-[current=page]:font-bold aria-[current=page]:text-leaf"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6 fill-none stroke-current stroke-[1.7]"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d={icon} />
              </svg>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
