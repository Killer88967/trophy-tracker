import {
  exchangeAccessCodeForAuthTokens,
  exchangeNpssoForAccessCode,
  getTitleTrophies,
  getTitleTrophyGroups,
  getUserTitles,
  getUserTrophiesEarnedForTitle,
  type AuthorizationPayload,
} from "psn-api";
import type { SourceGame } from "./sync";

type Service = "trophy" | "trophy2";

export async function psnLogin(npsso: string): Promise<AuthorizationPayload> {
  const code = await exchangeNpssoForAccessCode(npsso).catch(() => {
    throw new Error("PSN login failed. Your PSN_NPSSO token is probably expired: grab a new one.");
  });
  const { accessToken } = await exchangeAccessCodeForAuthTokens(code);
  return { accessToken };
}

// Games on the signed-in account, newest first, with the ids sync:psn needs
export async function listPsnTitles(auth: AuthorizationPayload) {
  const { trophyTitles } = await getUserTitles(auth, "me", { limit: 800 });
  return trophyTitles.map((t) => ({
    id: t.npCommunicationId,
    name: cleanName(t.trophyTitleName),
    platform: t.trophyTitlePlatform,
  }));
}

export async function fetchPsnGame(auth: AuthorizationPayload, id: string): Promise<SourceGame> {
  // PSN answers unknown ids with an error body instead of failing, so check for a title name
  const loadGroups = (npServiceName: Service) =>
    getTitleTrophyGroups(auth, id, { npServiceName })
      .then((g) => (g?.trophyTitleName ? g : null))
      .catch(() => null);

  // PS5 trophy lists use "trophy2", PS4/PS3/Vita use "trophy". Try PS5 first.
  let service: Service = "trophy2";
  let groups = await loadGroups(service);
  if (!groups) {
    service = "trophy";
    groups = await loadGroups(service);
  }
  if (!groups)
    throw new Error(`No trophy list found for ${id}. Check the id with: pnpm sync:psn --list`);

  const { trophies } = await getTitleTrophies(auth, id, "all", { npServiceName: service });

  if (!Array.isArray(trophies))
    throw new Error(`PSN didn't return trophies for ${id}. Try again in a moment.`);

  // Earned rates only come back for games this account has played; otherwise rarity stays empty
  const earned = await getUserTrophiesEarnedForTitle(auth, "me", id, "all", {
    npServiceName: service,
  }).catch(() => null);
  const rates = new Map<number, number>();
  for (const t of earned?.trophies ?? []) {
    const rate = Number(t.trophyEarnedRate);
    if (t.trophyEarnedRate && Number.isFinite(rate))
      rates.set(t.trophyId, Math.round(rate * 10) / 10);
  }

  return {
    externalId: id,
    name: cleanName(groups.trophyTitleName),
    achievements: trophies.map((t) => ({
      externalId: String(t.trophyId),
      name: t.trophyName?.trim() || "Hidden trophy",
      description: t.trophyDetail?.trim() || null,
      iconUrl: t.trophyIconUrl ?? null,
      hidden: t.trophyHidden,
      rarity: rates.get(t.trophyId) ?? null,
    })),
  };
}

// "ELDEN RING™" -> "ELDEN RING"
function cleanName(name: string) {
  return name.replace(/[™®©]/g, "").replace(/\s+/g, " ").trim();
}
