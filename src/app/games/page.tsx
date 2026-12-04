import type { Metadata } from "next";
import GamesIndex from "@/components/games-index";

export const metadata: Metadata = { title: "All games" };

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <GamesIndex />
    </div>
  );
}
