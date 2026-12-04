import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlatform } from "@/lib/site";
import { achievementCount, allAchievements, bandFor, bands, games, getGame, type Band } from "@/lib/catalog";
import { Cover } from "@/components/game-card";
import AchievementItem from "@/components/achievement-item";
import OpenFromHash from "@/components/open-from-hash";

type Props = PageProps<"/games/[platform]/[slug]">;

export function generateStaticParams() {
  return games.flatMap((g) => g.platforms.map((platform) => ({ platform, slug: g.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform, slug } = await params;
  const game = getGame(slug);
  const p = getPlatform(platform);
  if (!game || !p) return { title: "Game not found" };
  return {
    title: `${game.name} achievements on ${p.name}`,
    description: `All ${achievementCount(game)} ${game.name} achievements on ${p.name}, with a guide for each one.`,
  };
}

// params is only read inside Suspense so client navigations stay instant
export default function GamePage({ params }: Props) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <Suspense fallback={<GameSkeleton />}>
        <GameContent params={params} />
      </Suspense>
    </div>
  );
}

async function GameContent({ params }: Pick<Props, "params">) {
  const { platform, slug } = await params;
  const game = getGame(slug);
  const p = getPlatform(platform);
  if (!game || !p || !game.platforms.includes(p.id)) notFound();

  const all = allAchievements(game);
  const missable = all.filter((a) => a.missable).length;
  const bandCounts = (Object.keys(bands) as Band[]).map((band) => ({
    band,
    count: all.filter((a) => bandFor(a.rarity) === band).length,
  }));
  const otherPlatforms = game.platforms.filter((id) => id !== p.id).map((id) => getPlatform(id)!);
  const singles = [...game.singles].sort((a, b) => b.rarity - a.rarity);

  return (
    <>
      <OpenFromHash />

      <header className="flex gap-5 sm:gap-8">
        <Cover game={game} className="w-24 shrink-0 sm:w-36" />
        <div className="min-w-0 pt-1">
          <p className="text-sm text-muted">{p.name}</p>
          <h1 className="wide mt-1 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
            {game.name}
          </h1>

          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
            <Stat label="Achievements" value={all.length} />
            <Stat label="Progress tracks" value={game.tracks.length} />
            <Stat label="Missable" value={missable} />
          </dl>

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Achievements by rarity">
            {bandCounts.map(({ band, count }) => (
              <li key={band} className="flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${bands[band].color}`} />
                {bands[band].label}
                <span className="font-semibold tabular-nums">{count}</span>
              </li>
            ))}
          </ul>

          {otherPlatforms.length > 0 && (
            <p className="mt-5 text-sm text-muted">
              Also on{" "}
              {otherPlatforms.map((o, i) => (
                <span key={o.id}>
                  {i > 0 && (i === otherPlatforms.length - 1 ? " and " : ", ")}
                  <Link href={`/games/${o.id}/${game.slug}`} className="font-medium text-ink underline underline-offset-2">
                    {o.name}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </header>

      <section className="mt-14">
        <h2 className="wide text-2xl font-bold">Progress tracks</h2>
        <p className="mt-2 max-w-[60ch] text-muted">
          Each track is one goal with three tiers. Everything you do counts toward all of them at once.
        </p>
        <div className="mt-6 space-y-6">
          {game.tracks.map((track) => (
            <div key={track.id} className="overflow-hidden rounded-xl border border-line bg-paper">
              <h3 className="wide border-b border-line bg-mist/60 px-4 py-3 font-bold sm:px-5">{track.name}</h3>
              {track.tiers.map((tier) => (
                <AchievementItem key={tier.id} achievement={tier} />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="wide text-2xl font-bold">Other achievements</h2>
        <p className="mt-2 text-muted">Easiest first.</p>
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-paper">
          {singles.map((a) => (
            <AchievementItem key={a.id} achievement={a} />
          ))}
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="wide text-2xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function GameSkeleton() {
  return (
    <div className="flex gap-5 sm:gap-8">
      <div className="aspect-3/4 w-24 shrink-0 animate-pulse rounded-md bg-line sm:w-36" />
      <div className="flex-1 space-y-4 pt-1">
        <div className="h-4 w-20 animate-pulse rounded bg-line" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-line" />
        <div className="h-12 w-1/2 animate-pulse rounded bg-line" />
      </div>
    </div>
  );
}
