"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { platforms } from "@/lib/site";

const items = [
  { href: "/games", label: "All games", id: "all" },
  ...platforms.map((p) => ({ href: `/games/${p.id}`, label: p.name, id: p.id })),
];

export function PlatformLinks({ active }: { active?: string }) {
  return (
    <nav aria-label="Platforms" className="-mx-1 flex gap-1 overflow-x-auto text-sm">
      {items.map((item) => {
        const current = item.id === active;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={`shrink-0 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
              current ? "bg-ink text-paper" : "text-muted hover:bg-paper hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

// usePathname sits behind the Suspense boundary in header.tsx (required with cacheComponents)
export default function PlatformNav() {
  const pathname = usePathname();
  const active =
    pathname === "/games"
      ? "all"
      : platforms.find((p) => pathname.startsWith(`/games/${p.id}`))?.id;
  return <PlatformLinks active={active} />;
}
