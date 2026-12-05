import type { PrismaClient } from "@/generated/prisma/client";
import type { PlatformId } from "./site";
import type { SteamAchievement } from "./steam";
import { detectTracks } from "./tracks";

// What every platform's fetcher returns
export type SourceGame = {
  externalId: string;
  name: string;
  achievements: SteamAchievement[];
};

export function slugify(text: string) {
  return text
    .replace(/[™®©]/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type SyncResult = {
  name: string;
  slug: string;
  achievements: number;
  tracks: number;
  removed: number;
  hasCover: boolean;
};

// Upserts one game, its achievements and auto-detected tracks.
// Guides, missable flags and locked tracks are never overwritten.
export async function saveGame(
  prisma: PrismaClient,
  platform: PlatformId,
  source: SourceGame,
  extra: { coverUrl?: string | null } = {},
): Promise<SyncResult> {
  return prisma.$transaction(
    async (tx) => {
      const key = { platform_externalId: { platform, externalId: source.externalId } };
      const existing = await tx.game.findUnique({ where: key });

      // Keep an existing slug so links don't break; otherwise avoid clashing with another game
      let slug = existing?.slug ?? slugify(source.name);
      if (!existing) {
        const clash = await tx.game.findUnique({ where: { platform_slug: { platform, slug } } });
        if (clash) slug = `${slug}-${source.externalId.toLowerCase()}`;
      }

      // No cover of its own? Borrow one from the same game on another platform
      let coverUrl = extra.coverUrl ?? null;
      if (!coverUrl && !existing?.coverUrl) {
        const sibling = await tx.game.findFirst({
          where: { slug, platform: { not: platform }, coverUrl: { not: null } },
          select: { coverUrl: true },
        });
        coverUrl = sibling?.coverUrl ?? null;
      }

      const game = await tx.game.upsert({
        where: key,
        create: { platform, externalId: source.externalId, slug, name: source.name, coverUrl },
        // Only replace the cover when a new one was found
        update: { name: source.name, syncedAt: new Date(), ...(coverUrl ? { coverUrl } : {}) },
      });

      for (const a of source.achievements) {
        const data = {
          name: a.name,
          description: a.description,
          iconUrl: a.iconUrl,
          hidden: a.hidden,
          rarity: a.rarity,
        };
        await tx.achievement.upsert({
          where: { gameId_externalId: { gameId: game.id, externalId: a.externalId } },
          create: { gameId: game.id, externalId: a.externalId, ...data },
          update: data,
        });
      }

      const { count: removed } = await tx.achievement.deleteMany({
        where: {
          gameId: game.id,
          externalId: { notIn: source.achievements.map((a) => a.externalId) },
        },
      });

      // Rebuild auto-detected tracks. Achievements in locked tracks are left as they are.
      const locked = await tx.achievement.findMany({
        where: { gameId: game.id, track: { locked: true } },
        select: { externalId: true },
      });
      const lockedIds = new Set(locked.map((a) => a.externalId));
      const lockedKeys = new Set(
        (
          await tx.track.findMany({
            where: { gameId: game.id, locked: true },
            select: { key: true },
          })
        ).map((t) => t.key),
      );

      await tx.track.deleteMany({ where: { gameId: game.id, locked: false } });

      // Skip tracks you've edited or disbanded: their keys belong to locked tracks
      const detected = detectTracks(
        source.achievements.filter((a) => !lockedIds.has(a.externalId)),
      ).filter((t) => !lockedKeys.has(t.key));

      for (const t of detected) {
        const track = await tx.track.create({
          data: { gameId: game.id, key: t.key, name: t.name },
        });
        // Sequential: queries in one transaction share a single connection
        for (const [i, externalId] of t.members.entries()) {
          await tx.achievement.update({
            where: { gameId_externalId: { gameId: game.id, externalId } },
            data: { trackId: track.id, trackOrder: i },
          });
        }
      }

      return {
        name: game.name,
        slug: game.slug,
        achievements: source.achievements.length,
        tracks: detected.length,
        removed,
        hasCover: Boolean(game.coverUrl),
      };
    },
    { timeout: 120_000, maxWait: 10_000 },
  );
}
