import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import type { PlatformId } from "./site";
import type {
  AchievementView,
  FeaturedTrack,
  GameDetail,
  GameSummary,
  HardUnlock,
  TrackView,
} from "./types";

/*
 * Every database read the pages make. Each one is cached ("use cache") so pages
 * keep their static shell under cacheComponents. Data refreshes hourly; a fresh
 * sync shows up after that, or on the next deploy.
 */

const summarySelect = {
  platform: true,
  slug: true,
  name: true,
  coverUrl: true,
  _count: { select: { achievements: true } },
} as const;

type SummaryRow = {
  platform: PlatformId;
  slug: string;
  name: string;
  coverUrl: string | null;
  _count: { achievements: number };
};

function toSummary(row: SummaryRow): GameSummary {
  return {
    platform: row.platform,
    slug: row.slug,
    name: row.name,
    coverUrl: row.coverUrl,
    achievementCount: row._count.achievements,
  };
}

type AchievementRow = {
  id: string;
  externalId: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  rarity: number | null;
  hidden: boolean;
  missable: boolean;
  guide: { steps: string[] } | null;
};

function toAchievement(row: AchievementRow): AchievementView {
  return {
    id: row.id,
    anchor: row.externalId.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: row.name,
    description: row.description,
    iconUrl: row.iconUrl,
    rarity: row.rarity,
    hidden: row.hidden,
    missable: row.missable,
    steps: row.guide?.steps ?? [],
  };
}

const achievementSelect = {
  id: true,
  externalId: true,
  name: true,
  description: true,
  iconUrl: true,
  rarity: true,
  hidden: true,
  missable: true,
  guide: { select: { steps: true } },
} as const;

export async function listGames(platform?: PlatformId): Promise<GameSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("games");

  const rows = await prisma.game.findMany({
    where: platform ? { platform } : undefined,
    select: summarySelect,
    orderBy: { name: "asc" },
  });
  return rows.map(toSummary);
}

export async function recentGames(limit: number): Promise<GameSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("games");

  const rows = await prisma.game.findMany({
    select: summarySelect,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toSummary);
}

export async function searchGames(query: string): Promise<GameSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("games");

  const rows = await prisma.game.findMany({
    where: { name: { contains: query, mode: "insensitive" } },
    select: summarySelect,
    orderBy: { name: "asc" },
    take: 60,
  });
  return rows.map(toSummary);
}

export async function getGame(platform: PlatformId, slug: string): Promise<GameDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("games", `game:${platform}:${slug}`);

  const game = await prisma.game.findUnique({
    where: { platform_slug: { platform, slug } },
    select: {
      ...summarySelect,
      externalId: true,
      tracks: {
        // Disbanded tracks have no members; they only exist so the sync doesn't recreate them
        where: { achievements: { some: {} } },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          achievements: { select: achievementSelect, orderBy: { trackOrder: "asc" } },
        },
      },
      achievements: {
        where: { trackId: null },
        select: achievementSelect,
        // Easiest first; achievements without rarity data go last
        orderBy: [{ rarity: { sort: "desc", nulls: "last" } }, { name: "asc" }],
      },
    },
  });
  if (!game) return null;

  const others = await prisma.game.findMany({
    where: { slug, platform: { not: platform } },
    select: { platform: true },
  });

  const tracks: TrackView[] = game.tracks.map((t) => ({
    id: t.id,
    name: t.name,
    tiers: t.achievements.map(toAchievement),
  }));

  return {
    ...toSummary(game),
    externalId: game.externalId,
    achievementCount: game._count.achievements,
    tracks,
    singles: game.achievements.map(toAchievement),
    otherPlatforms: others.map((o) => o.platform),
  };
}

// A track with at least three tiers that all have rarity data, for the home page
export async function featuredTrack(): Promise<FeaturedTrack | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("games");

  const tracks = await prisma.track.findMany({
    where: { achievements: { some: {}, none: { rarity: null } } },
    select: {
      id: true,
      name: true,
      game: { select: summarySelect },
      achievements: { select: achievementSelect, orderBy: { trackOrder: "asc" } },
    },
    orderBy: { game: { createdAt: "desc" } },
    take: 20,
  });

  const pick =
    tracks.find((t) => t.achievements.length >= 3) ??
    tracks.find((t) => t.achievements.length >= 2);
  if (!pick) return null;

  return {
    game: toSummary(pick.game),
    track: {
      id: pick.id,
      name: pick.name,
      tiers: pick.achievements.slice(0, 3).map(toAchievement),
    },
  };
}

// The rarest achievement from each game, rarest first
export async function hardestUnlocks(limit: number): Promise<HardUnlock[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("games");

  const rows = await prisma.achievement.findMany({
    where: { rarity: { not: null }, hidden: false },
    select: { ...achievementSelect, game: { select: summarySelect } },
    orderBy: { rarity: "asc" },
    take: 300,
  });

  const seen = new Set<string>();
  const picks: HardUnlock[] = [];
  for (const row of rows) {
    const id = `${row.game.platform}:${row.game.slug}`;
    if (seen.has(id)) continue;
    seen.add(id);
    picks.push({ game: toSummary(row.game), achievement: toAchievement(row) });
    if (picks.length === limit) break;
  }
  return picks;
}

// For generateStaticParams
export async function gameParams(): Promise<{ platform: PlatformId; slug: string }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("games");

  return prisma.game.findMany({ select: { platform: true, slug: true } });
}
