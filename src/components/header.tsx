import { Suspense } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import PlatformNav, { PlatformLinks } from "@/components/platform-nav";
import HeaderSearch, { SearchField } from "@/components/header-search";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-mist/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label={`${site.name} home`}
        >
          <span className="wide grid size-8 place-items-center rounded-md bg-ink text-xs font-bold text-paper">
            TT
          </span>
          <span className="wide hidden text-[15px] font-semibold sm:inline">{site.name}</span>
        </Link>

        {/* Below md the nav drops to its own row so the search keeps its width */}
        <div className="order-last w-full md:order-none md:w-auto">
          <Suspense fallback={<PlatformLinks />}>
            <PlatformNav />
          </Suspense>
        </div>

        <div className="ml-auto min-w-0 flex-1 md:max-w-xs">
          <Suspense fallback={<SearchField />}>
            <HeaderSearch />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
