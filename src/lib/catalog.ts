import type { PlatformId } from "./site";

/*
 * Mock catalog until the Prisma sync is wired up.
 * Achievement lists, rarity numbers and guides are generated placeholders,
 * not real data for these games.
 */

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

export type Achievement = {
  id: string;
  name: string;
  description: string;
  rarity: number;
  missable: boolean;
  steps: string[];
};

export type Track = {
  id: string;
  name: string;
  tiers: Achievement[];
};

export type Game = {
  slug: string;
  name: string;
  platforms: PlatformId[];
  hue: number;
  tracks: Track[];
  singles: Achievement[];
};

const base: Omit<Game, "tracks" | "singles">[] = [
  { slug: "elden-ring", name: "Elden Ring", platforms: ["steam", "psn", "xbox"], hue: 42 },
  { slug: "baldurs-gate-3", name: "Baldur’s Gate 3", platforms: ["steam", "psn", "xbox"], hue: 352 },
  { slug: "helldivers-2", name: "Helldivers 2", platforms: ["steam", "psn", "xbox"], hue: 48 },
  { slug: "forza-horizon-5", name: "Forza Horizon 5", platforms: ["steam", "psn", "xbox"], hue: 196 },
  { slug: "stardew-valley", name: "Stardew Valley", platforms: ["steam", "psn", "xbox"], hue: 112 },
  { slug: "hades-ii", name: "Hades II", platforms: ["steam"], hue: 284 },
  { slug: "starfield", name: "Starfield", platforms: ["steam", "xbox"], hue: 222 },
  { slug: "god-of-war-ragnarok", name: "God of War Ragnarök", platforms: ["steam", "psn"], hue: 8 },
  { slug: "astro-bot", name: "Astro Bot", platforms: ["psn"], hue: 205 },
];

const trackTemplates = [
  { id: "enemies", name: "Enemy hunter", verb: "Defeat", unit: "enemies", counts: [50, 500, 2500], names: ["Warmed up", "Seasoned", "Relentless"] },
  { id: "collect", name: "Collector", verb: "Collect", unit: "collectibles", counts: [10, 50, 150], names: ["Pocketful", "Hoarder", "Curator"] },
  { id: "explore", name: "Explorer", verb: "Discover", unit: "locations", counts: [5, 25, 60], names: ["Wanderer", "Pathfinder", "Cartographer"] },
  { id: "craft", name: "Crafter", verb: "Craft", unit: "items", counts: [10, 100, 500], names: ["Tinkerer", "Artisan", "Master crafter"] },
];

const tierRarity = [72, 31, 6];

const singleTemplates = [
  {
    id: "first-boss",
    name: "First blood",
    description: "Defeat the first major boss.",
    rarity: 84,
    missable: false,
    steps: [
      "Follow the main path until the first boss arena.",
      "Learn its attack pattern before going aggressive. Most first bosses telegraph every big hit.",
      "If you get stuck, explore nearby areas for upgrades and come back stronger.",
    ],
  },
  {
    id: "story",
    name: "Credits rolled",
    description: "Finish the main story.",
    rarity: 41,
    missable: false,
    steps: [
      "Play through every main quest in order.",
      "Side content is optional, but the extra levels make late bosses much easier.",
      "The achievement unlocks as the credits start.",
    ],
  },
  {
    id: "secret",
    name: "Off the map",
    description: "Find a hidden area.",
    rarity: 27,
    missable: false,
    steps: [
      "Look for walls with a different texture or a draft of light.",
      "Hidden areas are usually near the edges of the map, behind breakable objects.",
      "The achievement pops when you enter the area, not when you leave it.",
    ],
  },
  {
    id: "point-of-no-return",
    name: "Point of no return",
    description: "Complete a side quest before the final chapter locks it.",
    rarity: 16,
    missable: true,
    steps: [
      "Make a manual save before starting the final chapter.",
      "Finish every open side quest in your journal first.",
      "If you miss it, reload that save rather than starting a new playthrough.",
    ],
  },
  {
    id: "hardest",
    name: "No mercy",
    description: "Finish the story on the hardest difficulty.",
    rarity: 5.8,
    missable: false,
    steps: [
      "Start a fresh save on the hardest difficulty. Lowering it at any point usually disqualifies the run.",
      "Max out healing and defense upgrades before taking risks.",
      "Save often and back up your save before each major boss.",
    ],
  },
  {
    id: "speed",
    name: "Against the clock",
    description: "Finish the story in under 10 hours.",
    rarity: 3.1,
    missable: false,
    steps: [
      "Do this on a second playthrough, once you know the route.",
      "Skip every cutscene and all optional content.",
      "The timer counts in-game time, so pausing and menus don’t count against you.",
    ],
  },
  {
    id: "completionist",
    name: "Completionist",
    description: "Unlock every other achievement.",
    rarity: 1.4,
    missable: false,
    steps: [
      "Check the missable achievements first and plan around them.",
      "Work through progress tracks while you play the story, not after.",
      "This unlocks automatically once everything else is done.",
    ],
  },
];

// Deterministic pseudo-random numbers so the mock data is stable between renders
function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function jitter(rand: () => number, value: number) {
  const next = value * (0.7 + rand() * 0.6);
  return Math.min(98, Math.round(next * 10) / 10);
}

function build(game: (typeof base)[number]): Game {
  const rand = seeded(game.slug);
  const picked = [...trackTemplates].sort(() => rand() - 0.5).slice(0, 3);

  const tracks: Track[] = picked.map((t) => ({
    id: t.id,
    name: t.name,
    tiers: t.counts.map((count, i) => ({
      id: `${t.id}-${i + 1}`,
      name: t.names[i],
      description: `${t.verb} ${count.toLocaleString("en-US")} ${t.unit}.`,
      rarity: jitter(rand, tierRarity[i]),
      missable: false,
      steps: [
        `Every one of the ${t.unit} counts toward all three tiers, so work toward the highest one from the start.`,
        `Progress carries over between sessions. You don’t need to do it in one sitting.`,
        i === 2
          ? `This tier takes the longest. Most players finish it after the story, while cleaning up other achievements.`
          : `You’ll likely unlock this naturally while playing the story.`,
      ],
    })),
  }));

  const singles = singleTemplates.map((s) => ({ ...s, rarity: jitter(rand, s.rarity) }));

  return { ...game, tracks, singles };
}

export const games: Game[] = base.map(build);

export function getGame(slug: string) {
  return games.find((g) => g.slug === slug);
}

export function gamesOn(platform?: PlatformId) {
  return platform ? games.filter((g) => g.platforms.includes(platform)) : games;
}

export function achievementCount(game: Game) {
  return game.tracks.length * 3 + game.singles.length;
}

export function allAchievements(game: Game) {
  return [...game.tracks.flatMap((t) => t.tiers), ...game.singles];
}

// One hard unlock per game, never the same achievement name twice, rarest first
export function hardestUnlocks(limit: number) {
  const used = new Set<string>(["Completionist"]);
  const picks = games.slice(0, limit).map((game) => {
    const achievement = allAchievements(game)
      .filter((a) => !used.has(a.name))
      .reduce((a, b) => (b.rarity < a.rarity ? b : a));
    used.add(achievement.name);
    return { game, achievement };
  });
  return picks.sort((a, b) => a.achievement.rarity - b.achievement.rarity);
}

export function formatRarity(rarity: number) {
  return `${rarity.toFixed(1)}%`;
}
