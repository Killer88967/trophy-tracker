import { achievementCount, gamesOn } from "@/lib/catalog";
import { getPlatform, type PlatformId } from "@/lib/site";
import GameCard, { GameGrid } from "@/components/game-card";

// Shared by /games and /games/[platform]
export default function GamesIndex({ platform }: { platform?: PlatformId }) {
  const list = gamesOn(platform);
  const title = platform ? `${getPlatform(platform)!.name} games` : "All games";

  return (
    <>
      <div className="mb-8 flex items-baseline gap-3">
        <h1 className="wide text-3xl font-bold">{title}</h1>
        <span className="text-muted">{list.length}</span>
      </div>
      <GameGrid>
        {list.map((game) => (
          <GameCard
            key={game.slug}
            game={game}
            href={`/games/${platform ?? game.platforms[0]}/${game.slug}`}
            detail={
              platform
                ? `${achievementCount(game)} achievements`
                : game.platforms.map((p) => getPlatform(p)!.name).join(", ")
            }
          />
        ))}
      </GameGrid>
    </>
  );
}

export function GamesIndexSkeleton() {
  return (
    <>
      <div className="mb-8 h-9 w-56 animate-pulse rounded bg-line" />
      <GameGrid>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>
            <div className="aspect-3/4 animate-pulse rounded-md bg-line" />
            <div className="mt-2.5 h-4 w-3/4 animate-pulse rounded bg-line" />
          </div>
        ))}
      </GameGrid>
    </>
  );
}
