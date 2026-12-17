"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/me", label: "저장한 요리" },
  { href: "/me/cooked", label: "해 먹은 요리" },
];

export function MyRecipesTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="내 요리" className="mt-5 flex gap-1 rounded-xl bg-line/60 p-1 sm:w-fit">
      {TABS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="flex h-10 flex-1 items-center justify-center rounded-lg px-1 whitespace-nowrap text-muted hover:text-ink aria-[current=page]:bg-paper aria-[current=page]:font-bold aria-[current=page]:text-ink aria-[current=page]:shadow-xs sm:px-5"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
