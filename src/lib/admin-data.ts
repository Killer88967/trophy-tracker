import { prisma } from "./db";
import type { PlatformId } from "./site";

// Uncached reads for the admin pages: always fresh. Callers must run requireAdmin() first.

export type AdminGameRow = {
  platform: PlatformId;
  slug: string;
  name: string;
  achievements: number;
  guides: number;
};

export async function adminGames(): Promise<AdminGameRow[]> {
  const [games, guideCounts] = await Promise.all([
    prisma.game.findMany({
      select: {
        id: true,
        platform: true,
        slug: true,
        name: true,
        _count: { select: { achievements: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.achievement.groupBy({
      by: ["gameId"],
      where: { guide: { isNot: null } },
      _count: { _all: true },
    }),
  ]);

  const guides = new Map(guideCounts.map((g) => [g.gameId, g._count._all]));
  return games.map((g) => ({
    platform: g.platform,
    slug: g.slug,
    name: g.name,
    achievements: g._count.achievements,
    guides: guides.get(g.id) ?? 0,
  }));
}

export type AdminAchievement = {
  id: string;
  name: string;
  description: string | null;
  rarity: number | null;
  hidden: boolean;
  missable: boolean;
  steps: string[];
  trackId: string | null;
};

export type AdminTrack = {
  id: string;
  name: string;
  locked: boolean;
  achievements: AdminAchievement[];
};

export type AdminGame = {
  platform: PlatformId;
  slug: string;
  name: string;
  tracks: AdminTrack[];
  singles: AdminAchievement[];
};

const achievementSelect = {
  id: true,
  name: true,
  description: true,
  rarity: true,
  hidden: true,
  missable: true,
  trackId: true,
  guide: { select: { steps: true } },
} as const;

type AchievementRow = Omit<AdminAchievement, "steps"> & { guide: { steps: string[] } | null };

const toAdmin = ({ guide, ...rest }: AchievementRow): AdminAchievement => ({
  ...rest,
  steps: guide?.steps ?? [],
});

export async function adminGame(platform: PlatformId, slug: string): Promise<AdminGame | null> {
  const game = await prisma.game.findUnique({
    where: { platform_slug: { platform, slug } },
    select: {
      platform: true,
      slug: true,
      name: true,
      tracks: {
        // Disbanded tracks have no members; they only exist so the sync doesn't recreate them
        where: { achievements: { some: {} } },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          locked: true,
          achievements: { select: achievementSelect, orderBy: { trackOrder: "asc" } },
        },
      },
      achievements: {
        where: { trackId: null },
        select: achievementSelect,
        orderBy: [{ rarity: { sort: "desc", nulls: "last" } }, { name: "asc" }],
      },
    },
  });
  if (!game) return null;

  return {
    platform: game.platform,
    slug: game.slug,
    name: game.name,
    tracks: game.tracks.map((t) => ({ ...t, achievements: t.achievements.map(toAdmin) })),
    singles: game.achievements.map(toAdmin),
  };
}
