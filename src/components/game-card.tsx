import Link from "next/link";
import { hueFor } from "@/lib/rarity";
import type { GameSummary } from "@/lib/types";

// Placeholder art until real covers come from IGDB
export function Cover({ game, className = "" }: { game: Pick<GameSummary, "name" | "slug">; className?: string }) {
  const hue = hueFor(game.slug);
  const initials = game.name
    .split(/\s+/)
    .filter((w) => /^[A-Z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return (
    <div
      aria-hidden
      className={`relative grid aspect-3/4 place-items-center overflow-hidden rounded-md ${className}`}
      style={{ background: `linear-gradient(155deg, hsl(${hue} 42% 46%), hsl(${hue + 25} 48% 22%))` }}
    >
      <span className="wide text-4xl font-bold text-white/85">{initials || game.name[0]}</span>
    </div>
  );
}

type Props = {
  game: GameSummary;
  detail: string;
};

export default function GameCard({ game, detail }: Props) {
  return (
    <Link href={`/games/${game.platform}/${game.slug}`} className="group block">
      <Cover game={game} className="ring-ink/0 ring-offset-2 ring-offset-mist transition group-hover:ring-2 group-hover:ring-ink" />
      <p className="mt-2.5 text-sm leading-snug font-semibold group-hover:underline">{game.name}</p>
      <p className="mt-0.5 text-xs text-muted">{detail}</p>
    </Link>
  );
}

export function GameGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 min-[480px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
      {children}
    </div>
  );
}

export function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
