import { bandFor, bands, formatRarity } from "@/lib/rarity";

type Props = {
  rarity: number | null;
  animate?: boolean;
  delay?: number;
};

// Percentage of players who unlocked it, coloured by rarity band
export default function RarityBar({ rarity, animate = false, delay = 0 }: Props) {
  if (rarity === null) {
    return (
      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 rounded-full bg-line" />
        <span className="w-12 text-right text-xs text-muted">No data</span>
      </div>
    );
  }

  const band = bands[bandFor(rarity)];

  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" title={band.label}>
        <div
          className={`h-full rounded-full ${band.color} ${animate ? "bar-fill" : ""}`}
          style={{
            width: `${Math.max(rarity, 1.5)}%`,
            animationDelay: animate ? `${delay}ms` : undefined,
          }}
        />
      </div>
      <span className="w-12 text-right text-sm font-semibold tabular-nums">
        {formatRarity(rarity)}
      </span>
    </div>
  );
}
