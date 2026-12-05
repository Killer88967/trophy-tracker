import type { PrismaClient } from "@/generated/prisma/client";
import type { SteamGame } from "./steam";
import { detectTracks } from "./tracks";

export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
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

// Upserts one Steam game, its achievements and auto-detected tracks.
// Guides, missable flags and locked tracks are never overwritten.
export async function saveSteamGame(
  prisma: PrismaClient,
  steam: SteamGame,
  extra: { coverUrl?: string | null } = {},
): Promise<SyncResult> {
  return prisma.$transaction(
    async (tx) => {
      const existing = await tx.game.findUnique({
        where: { platform_externalId: { platform: "steam", externalId: steam.appId } },
      });

      // Keep an existing slug so links don't break; otherwise avoid clashing with another game
      let slug = existing?.slug ?? slugify(steam.name);
      if (!existing) {
        const clash = await tx.game.findUnique({ where: { platform_slug: { platform: "steam", slug } } });
        if (clash) slug = `${slug}-${steam.appId}`;
      }

      const game = await tx.game.upsert({
        where: { platform_externalId: { platform: "steam", externalId: steam.appId } },
        create: { platform: "steam", externalId: steam.appId, slug, name: steam.name, coverUrl: extra.coverUrl ?? null },
        // Only replace the cover when a new one was found
        update: { name: steam.name, syncedAt: new Date(), ...(extra.coverUrl ? { coverUrl: extra.coverUrl } : {}) },
      });

      for (const a of steam.achievements) {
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
        where: { gameId: game.id, externalId: { notIn: steam.achievements.map((a) => a.externalId) } },
      });

      // Rebuild auto-detected tracks. Achievements in locked tracks are left as they are.
      const locked = await tx.achievement.findMany({
        where: { gameId: game.id, track: { locked: true } },
        select: { externalId: true },
      });
      const lockedIds = new Set(locked.map((a) => a.externalId));

      await tx.track.deleteMany({ where: { gameId: game.id, locked: false } });

      const detected = detectTracks(
        steam.achievements.filter((a) => !lockedIds.has(a.externalId)),
      );

      for (const t of detected) {
        const track = await tx.track.create({ data: { gameId: game.id, key: t.key, name: t.name } });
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
        achievements: steam.achievements.length,
        tracks: detected.length,
        removed,
        hasCover: Boolean(game.coverUrl),
      };
    },
    { timeout: 120_000, maxWait: 10_000 },
  );
}
