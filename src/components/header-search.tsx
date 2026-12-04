"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";

export function SearchField({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <Form action="/search" role="search" className="relative">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        key={defaultValue}
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Search games"
        aria-label="Search games"
        className="w-full rounded-md border border-line bg-paper py-2 pr-3 pl-9 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
      />
    </Form>
  );
}

// The only search box on the site. On /search it keeps showing the current query.
export default function HeaderSearch() {
  const pathname = usePathname();
  const params = useSearchParams();
  const q = pathname === "/search" ? (params.get("q") ?? "") : "";
  return <SearchField defaultValue={q} />;
}
