import Link from "next/link";
import { achievementCount, bandFor, bands, games, hardestUnlocks } from "@/lib/catalog";
import { getPlatform } from "@/lib/site";
import GameCard, { GameGrid } from "@/components/game-card";
import RarityBar from "@/components/rarity-bar";

export default function Home() {
  return (
    <>
      <Hero />
      <Popular />
      <Hardest />
    </>
  );
}

function Hero() {
  const game = games[0];
  const track = game.tracks[0];
  const platform = getPlatform(game.platforms[0])!;

  return (
    <section className="border-b border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.15fr_1fr] md:py-24">
        <div>
          <h1 className="wide max-w-[14ch] text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
            Every achievement, and exactly how to get it.
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-muted">
            Pick a game on Steam, PlayStation or Xbox to see its full list. Tiered achievements are
            grouped into one track, and every unlock opens a step-by-step guide.
          </p>
        </div>

        <figure className="rounded-xl border-[1.5px] border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-6">
          <figcaption className="flex items-baseline justify-between gap-4">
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
                  <span className="text-sm text-muted">{tier.description}</span>
                </div>
                <div className="mt-1.5">
                  <RarityBar rarity={tier.rarity} animate delay={250 + i * 180} />
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
            Three achievements, one track. The bar shows how many players have each tier.{" "}
            <Link href={`/games/${platform.id}/${game.slug}#${track.tiers[0].id}`} className="font-medium text-ink underline underline-offset-2">
              Read the guide
            </Link>
          </p>
        </figure>
      </div>
    </section>
  );
}

function Popular() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h2 className="wide mb-6 text-2xl font-bold">Popular games</h2>
      <GameGrid>
        {games.slice(0, 6).map((game) => (
          <GameCard
            key={game.slug}
            game={game}
            href={`/games/${game.platforms[0]}/${game.slug}`}
            detail={`${achievementCount(game)} achievements`}
          />
        ))}
      </GameGrid>
    </section>
  );
}

function Hardest() {
  const picks = hardestUnlocks(6);

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <h2 className="wide text-2xl font-bold">Hardest unlocks with guides</h2>
      <p className="mt-2 mb-6 max-w-[60ch] text-muted">
        The percentage is how many players have earned it.
      </p>

      <ul className="overflow-hidden rounded-xl border border-line bg-paper">
        {picks.map(({ game, achievement }) => {
          const band = bands[bandFor(achievement.rarity)];
          return (
            <li key={`${game.slug}-${achievement.id}`} className="border-b border-line last:border-b-0">
              <Link
                href={`/games/${game.platforms[0]}/${game.slug}#${achievement.id}`}
                className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 py-4 transition-colors hover:bg-mist sm:grid-cols-[auto_1fr_14rem] sm:px-5"
              >
                <span className={`size-3 rounded-full ${band.color}`} title={band.label} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{achievement.name}</span>
                  <span className="block truncate text-sm text-muted">
                    {game.name}. {achievement.description}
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
  );
}
