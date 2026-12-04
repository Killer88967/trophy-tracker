import { Suspense } from "react";
import type { Metadata } from "next";
import { achievementCount, games } from "@/lib/catalog";
import GameCard, { GameGrid } from "@/components/game-card";
import { GamesIndexSkeleton } from "@/components/games-index";

export const metadata: Metadata = { title: "Search" };

// Results only: the search box itself lives in the header
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Suspense fallback={<GamesIndexSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  if (!query) {
    return (
      <Message title="Search for a game">
        Type a game’s name in the search bar at the top of the page.
      </Message>
    );
  }

  const results = games.filter((g) => g.name.toLowerCase().includes(query.toLowerCase()));

  if (results.length === 0) {
    return (
      <Message title={`No games match “${query}”`}>
        Check the spelling, or try a shorter part of the name.
      </Message>
    );
  }

  return (
    <>
      <div className="mb-8 flex items-baseline gap-3">
        <h1 className="wide text-3xl font-bold">“{query}”</h1>
        <span className="text-muted">
          {results.length} {results.length === 1 ? "game" : "games"}
        </span>
      </div>
      <GameGrid>
        {results.map((game) => (
          <GameCard
            key={game.slug}
            game={game}
            href={`/games/${game.platforms[0]}/${game.slug}`}
            detail={`${achievementCount(game)} achievements`}
          />
        ))}
      </GameGrid>
    </>
  );
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-xl py-10">
      <h1 className="wide text-3xl font-bold text-balance">{title}</h1>
      <p className="mt-3 text-muted">{children}</p>
    </div>
  );
}
