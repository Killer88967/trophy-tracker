export type Band = "common" | "uncommon" | "rare" | "ultra";

export const bands: Record<Band, { label: string; color: string }> = {
  common: { label: "Common", color: "bg-bronze" },
  uncommon: { label: "Uncommon", color: "bg-silver" },
  rare: { label: "Rare", color: "bg-gold" },
  ultra: { label: "Ultra rare", color: "bg-platinum" },
};

export function bandFor(rarity: number): Band {
  if (rarity >= 50) return "common";
  if (rarity >= 20) return "uncommon";
  if (rarity >= 5) return "rare";
  return "ultra";
}

export function formatRarity(rarity: number) {
  return rarity < 0.1 ? "<0.1%" : `${rarity.toFixed(1)}%`;
}

// Stable hue per game for the placeholder cover
export function hueFor(text: string) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}
