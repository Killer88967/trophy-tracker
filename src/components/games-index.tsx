import { listGames } from "@/lib/data";
import { getPlatform, type PlatformId } from "@/lib/site";
import GameCard, { GameGrid, plural } from "@/components/game-card";
import EmptyState, { SyncHint } from "@/components/empty-state";

// Shared by /games and /games/[platform]
export default async function GamesIndex({ platform }: { platform?: PlatformId }) {
  const list = await listGames(platform);
  const name = platform ? getPlatform(platform)!.name : undefined;

  return (
    <>
      <div className="mb-8 flex items-baseline gap-3">
        <h1 className="wide text-3xl font-bold">{name ? `${name} games` : "All games"}</h1>
        {list.length > 0 && <span className="text-muted">{list.length}</span>}
      </div>

      {list.length === 0 ? (
        <EmptyState title={name ? `No ${name} games yet` : "No games yet"}>
          {platform === "xbox" ? "Xbox support is coming soon." : <SyncHint platform={platform} />}
        </EmptyState>
      ) : (
        <GameGrid>
          {list.map((game) => (
            <GameCard
              key={`${game.platform}-${game.slug}`}
              game={game}
              detail={
                platform
                  ? plural(game.achievementCount, "achievement")
                  : getPlatform(game.platform)!.name
              }
            />
          ))}
        </GameGrid>
      )}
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
