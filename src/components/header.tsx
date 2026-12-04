import Link from "next/link";
import { site } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="grid size-7 place-items-center rounded-md bg-gold text-sm font-black text-black">
            TT
          </span>
          {site.name}
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/games"
            className="rounded-md px-3 py-1.5 text-muted transition hover:bg-surface hover:text-white"
          >
            Browse
          </Link>
        </nav>
      </div>
    </header>
  );
}
