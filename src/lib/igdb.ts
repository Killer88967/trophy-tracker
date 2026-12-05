// IGDB (via Twitch credentials) for cover art. Optional: without credentials the
// site keeps using the placeholder covers.

type ExternalGameRow = {
  uid?: string;
  external_game_source?: { name?: string };
  game?: { cover?: { image_id?: string } };
};

let cached: { token: string; expiresAt: number } | null = null;

async function accessToken(clientId: string, secret: string) {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;

  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: secret,
    grant_type: "client_credentials",
  });
  const res = await fetch(`https://id.twitch.tv/oauth2/token?${params}`, { method: "POST" });
  if (!res.ok)
    throw new Error(
      `Twitch login failed (${res.status}). Check TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET.`,
    );

  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return cached.token;
}

export function igdbConfigured() {
  return Boolean(process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET);
}

// Steam app id -> IGDB cover URL, or null if IGDB has no match
export async function findSteamCover(appId: string): Promise<string | null> {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !secret) return null;

  const res = await fetch("https://api.igdb.com/v4/external_games", {
    method: "POST",
    headers: {
      "Client-ID": clientId,
      Authorization: `Bearer ${await accessToken(clientId, secret)}`,
      Accept: "application/json",
    },
    body: `fields uid, external_game_source.name, game.cover.image_id; where uid = "${appId}"; limit 20;`,
  });
  if (res.status === 429) throw new Error("IGDB rate limit hit. Try again in a moment.");
  if (!res.ok) throw new Error(`IGDB returned ${res.status}.`);

  return pickSteamCover(appId, (await res.json()) as ExternalGameRow[]);
}

// Other stores can reuse the same uid, so only accept rows whose source is Steam
export function pickSteamCover(appId: string, rows: ExternalGameRow[]): string | null {
  const match = rows.find(
    (r) =>
      r.uid === appId &&
      r.external_game_source?.name?.toLowerCase() === "steam" &&
      r.game?.cover?.image_id,
  );
  const imageId = match?.game?.cover?.image_id;
  return imageId ? `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${imageId}.jpg` : null;
}
