import Link from "next/link";
import { featuredTrack, hardestUnlocks, recentGames } from "@/lib/data";
import { bandFor, bands } from "@/lib/rarity";
import { getPlatform } from "@/lib/site";
import GameCard, { GameGrid, plural } from "@/components/game-card";
import RarityBar from "@/components/rarity-bar";
import EmptyState, { SyncHint } from "@/components/empty-state";

export default async function Home() {
  const [featured, recent, hardest] = await Promise.all([
    featuredTrack(),
    recentGames(6),
    hardestUnlocks(6),
  ]);

  return (
    <>
      <section className="border-b border-line">
        <div
          className={`mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:py-24 ${featured ? "md:grid-cols-[1.15fr_1fr]" : ""}`}
        >
          <div>
            <h1 className="wide max-w-[14ch] text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
              Every achievement, and exactly how to get it.
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-muted">
              Pick a game on Steam, PlayStation or Xbox to see its full list. Tiered achievements
              are grouped into one track, and every unlock opens a step-by-step guide.
            </p>
          </div>
          {featured && <TrackSpecimen featured={featured} />}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="wide mb-6 text-2xl font-bold">Recently added</h2>
        {recent.length === 0 ? (
          <EmptyState title="No games yet">
            <SyncHint />
          </EmptyState>
        ) : (
          <GameGrid>
            {recent.map((game) => (
              <GameCard
                key={`${game.platform}-${game.slug}`}
                game={game}
                detail={plural(game.achievementCount, "achievement")}
              />
            ))}
          </GameGrid>
        )}
      </section>

      {hardest.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <h2 className="wide text-2xl font-bold">Hardest unlocks</h2>
          <p className="mt-2 mb-6 max-w-[60ch] text-muted">
            The rarest achievement in each game. The percentage is how many players have earned it.
          </p>

          <ul className="overflow-hidden rounded-xl border border-line bg-paper">
            {hardest.map(({ game, achievement }) => {
              const band = bands[bandFor(achievement.rarity ?? 0)];
              return (
                <li key={achievement.id} className="border-b border-line last:border-b-0">
                  <Link
                    href={`/games/${game.platform}/${game.slug}#${achievement.anchor}`}
                    className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 py-4 transition-colors hover:bg-mist sm:grid-cols-[auto_1fr_14rem] sm:px-5"
                  >
                    <span className={`size-3 rounded-full ${band.color}`} title={band.label} />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{achievement.name}</span>
                      <span className="block truncate text-sm text-muted">
                        {game.name}
                        {achievement.description && `. ${achievement.description}`}
                      </span>
                    </span>
                    <span className="col-span-2 sm:col-span-1">
                      <RarityBar rarity={achievement.rarity} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}

function TrackSpecimen({
  featured: { game, track },
}: {
  featured: NonNullable<Awaited<ReturnType<typeof featuredTrack>>>;
}) {
  const platform = getPlatform(game.platform)!;

  return (
    <figure className="rounded-xl border-[1.5px] border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-6">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="wide text-lg font-bold">{track.name}</span>
        <span className="text-sm text-muted">
          {game.name} on {platform.name}
        </span>
      </figcaption>

      <ol className="mt-5 space-y-4">
        {track.tiers.map((tier, i) => (
          <li key={tier.id}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{tier.name}</span>
              <span className="text-right text-sm text-muted">{tier.description}</span>
            </div>
            <div className="mt-1.5">
              <RarityBar rarity={tier.rarity} animate delay={250 + i * 180} />
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
        {track.tiers.length} achievements, one track. The bar shows how many players have each tier.{" "}
        <Link
          href={`/games/${game.platform}/${game.slug}#${track.tiers[0].anchor}`}
          className="font-medium text-ink underline underline-offset-2"
        >
          See the full list
        </Link>
      </p>
    </figure>
  );
}
