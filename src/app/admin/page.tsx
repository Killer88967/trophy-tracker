import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { adminGames } from "@/lib/admin-data";
import { getPlatform } from "@/lib/site";
import { logout } from "./login/actions";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="wide text-3xl font-bold">Guides</h1>
        <form action={logout}>
          <button className="text-sm font-medium text-muted underline underline-offset-2 hover:text-ink">
            Sign out
          </button>
        </form>
      </div>
      <p className="mt-2 text-muted">Pick a game to write guides, mark missables and fix tracks.</p>

      {/* The session is request data, so it's read behind Suspense */}
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-xl bg-line" />}>
        <GameList />
      </Suspense>
    </div>
  );
}

async function GameList() {
  await requireAdmin();
  const games = await adminGames();

  if (games.length === 0) {
    return (
      <p className="mt-8 text-muted">
        No games yet. Sync some first with pnpm sync:steam or pnpm sync:psn.
      </p>
    );
  }

  return (
    <ul className="mt-8 overflow-hidden rounded-xl border border-line bg-paper">
      {games.map((g) => {
        const done = g.achievements > 0 ? Math.round((g.guides / g.achievements) * 100) : 0;
        return (
          <li key={`${g.platform}-${g.slug}`} className="border-b border-line last:border-b-0">
            <Link
              href={`/admin/games/${g.platform}/${g.slug}`}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-4 hover:bg-mist sm:grid-cols-[1fr_12rem] sm:px-5"
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">{g.name}</span>
                <span className="block text-sm text-muted">{getPlatform(g.platform)!.name}</span>
              </span>
              <span className="text-right text-sm">
                <span className="font-semibold tabular-nums">
                  {g.guides} of {g.achievements}
                </span>{" "}
                <span className="text-muted">guides</span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full rounded-full bg-ink"
                    style={{ width: `${done}%` }}
                  />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
