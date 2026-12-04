import type { Metadata } from "next";
import PlatformGrid from "@/components/platform-grid";

export const metadata: Metadata = { title: "Browse games" };

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-bold">Browse games</h1>
      <p className="mt-2 mb-10 text-muted">
        Pick a platform to see its games and achievements.
      </p>
      <PlatformGrid />
    </div>
  );
}
