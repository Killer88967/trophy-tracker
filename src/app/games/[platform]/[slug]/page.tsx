import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { gameParams, getGame } from "@/lib/data";
import { bandFor, bands, type Band } from "@/lib/rarity";
import { getPlatform } from "@/lib/site";
import { Cover, plural } from "@/components/game-card";
import AchievementItem from "@/components/achievement-item";
import OpenFromHash from "@/components/open-from-hash";

type Props = PageProps<"/games/[platform]/[slug]">;

// cacheComponents needs at least one entry; an empty database gets a placeholder that 404s
export async function generateStaticParams() {
  const params = await gameParams();
  return params.length > 0 ? params : [{ platform: "steam", slug: "__placeholder__" }];
}

async function load(params: Props["params"]) {
  const { platform, slug } = await params;
  const p = getPlatform(platform);
  const game = p ? await getGame(p.id, slug) : null;
  return p && game ? { p, game } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load(params);
  if (!found) return { title: "Game not found" };
  const { p, game } = found;
  return {
    title: `${game.name} achievements on ${p.name}`,
    description: `All ${game.achievementCount} ${game.name} achievements on ${p.name}, with rarity and guides.`,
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
  const found = await load(params);
  if (!found) notFound();
  const { p, game } = found;

  const all = [...game.tracks.flatMap((t) => t.tiers), ...game.singles];
  const missable = all.filter((a) => a.missable).length;
  const bandCounts = (Object.keys(bands) as Band[])
    .map((band) => ({
      band,
      count: all.filter((a) => a.rarity !== null && bandFor(a.rarity) === band).length,
    }))
    .filter((b) => b.count > 0);
  const otherPlatforms = game.otherPlatforms.map((id) => getPlatform(id)!);
  const searchContext = `${game.name} ${p.id === "psn" ? "trophy" : "achievement"}`;

  return (
    <>
      <OpenFromHash />

      <header className="flex gap-5 sm:gap-8">
        <Cover
          game={game}
          sizes="(min-width: 640px) 144px, 96px"
          className="w-24 shrink-0 sm:w-36"
        />
        <div className="min-w-0 pt-1">
          <p className="text-sm text-muted">{p.name}</p>
          <h1 className="wide mt-1 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
            {game.name}
          </h1>

          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
            <Stat label="Achievements" value={game.achievementCount} />
            {game.tracks.length > 0 && <Stat label="Progress tracks" value={game.tracks.length} />}
            {missable > 0 && <Stat label="Missable" value={missable} />}
          </dl>

          {bandCounts.length > 0 && (
            <ul
              className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm"
              aria-label="Achievements by rarity"
            >
              {bandCounts.map(({ band, count }) => (
                <li key={band} className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${bands[band].color}`} />
                  {bands[band].label}
                  <span className="font-semibold tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          )}

          {p.id === "steam" && (
            <p className="mt-5 text-sm">
              <a
                href={`https://steamcommunity.com/app/${game.externalId}/guides/`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline underline-offset-2"
              >
                Steam Community guides
              </a>
            </p>
          )}

          {otherPlatforms.length > 0 && (
            <p className="mt-5 text-sm text-muted">
              Also on{" "}
              {otherPlatforms.map((o, i) => (
                <span key={o.id}>
                  {i > 0 && (i === otherPlatforms.length - 1 ? " and " : ", ")}
                  <Link
                    href={`/games/${o.id}/${game.slug}`}
                    className="font-medium text-ink underline underline-offset-2"
                  >
                    {o.name}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </header>

      {game.tracks.length > 0 && (
        <section className="mt-14">
          <h2 className="wide text-2xl font-bold">Progress tracks</h2>
          <p className="mt-2 max-w-[60ch] text-muted">
            Tiered achievements grouped into one goal. Everything you do counts toward every tier.
          </p>
          <div className="mt-6 space-y-6">
            {game.tracks.map((track) => (
              <div
                key={track.id}
                className="overflow-hidden rounded-xl border border-line bg-paper"
              >
                <div className="flex items-baseline gap-2 border-b border-line bg-mist/60 px-4 py-3 sm:px-5">
                  <h3 className="wide font-bold">{track.name}</h3>
                  <span className="text-sm text-muted">{plural(track.tiers.length, "tier")}</span>
                </div>
                {track.tiers.map((tier) => (
                  <AchievementItem key={tier.id} achievement={tier} searchContext={searchContext} />
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {game.singles.length > 0 && (
        <section className="mt-14">
          <h2 className="wide text-2xl font-bold">
            {game.tracks.length > 0 ? "Other achievements" : "Achievements"}
          </h2>
          <p className="mt-2 text-muted">Easiest first.</p>
          <div className="mt-6 overflow-hidden rounded-xl border border-line bg-paper">
            {game.singles.map((a) => (
              <AchievementItem key={a.id} achievement={a} searchContext={searchContext} />
            ))}
          </div>
        </section>
      )}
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
