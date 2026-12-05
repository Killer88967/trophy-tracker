"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

// Every action re-checks the session: server actions are public endpoints.

export type SaveState = { saved?: number; error?: string };

// Public pages cache under "games"; this refreshes them immediately
function refreshPublicPages() {
  updateTag("games");
}

export async function saveAchievement(_: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const missable = formData.get("missable") === "on";
  // One step per line; blank lines are ignored
  const steps = String(formData.get("steps") ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").trim())
    .filter(Boolean);

  if (steps.some((s) => s.length > 1000))
    return { error: "Keep each step under 1,000 characters." };

  try {
    await prisma.$transaction([
      prisma.achievement.update({ where: { id }, data: { missable } }),
      steps.length > 0
        ? prisma.guide.upsert({
            where: { achievementId: id },
            create: { achievementId: id, steps },
            update: { steps },
          })
        : prisma.guide.deleteMany({ where: { achievementId: id } }),
    ]);
  } catch {
    return {
      error: "Couldn’t save. The achievement may have been removed by a sync; reload the page.",
    };
  }

  refreshPublicPages();
  return { saved: Date.now() };
}

// Editing a track by hand locks it, so the next sync keeps your changes
export async function saveTrack(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "")
    .trim()
    .slice(0, 120);
  const locked = formData.get("locked") === "on";
  if (!name) return;

  await prisma.track.update({ where: { id }, data: { name, locked } });
  refreshPublicPages();
}

export async function removeFromTrack(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const achievement = await prisma.achievement.findUnique({
    where: { id },
    select: { trackId: true },
  });
  if (!achievement?.trackId) return;

  await prisma.$transaction([
    prisma.achievement.update({ where: { id }, data: { trackId: null, trackOrder: null } }),
    prisma.track.update({ where: { id: achievement.trackId }, data: { locked: true } }),
  ]);
  refreshPublicPages();
}

// Splits a wrongly detected track back into separate achievements.
// The empty track stays, locked, so the sync doesn't detect it again.
export async function disbandTrack(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  await prisma.$transaction([
    prisma.achievement.updateMany({
      where: { trackId: id },
      data: { trackId: null, trackOrder: null },
    }),
    prisma.track.update({ where: { id }, data: { locked: true } }),
  ]);
  refreshPublicPages();
}
