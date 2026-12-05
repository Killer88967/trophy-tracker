// Usage: pnpm sync:steam <appId> [appId...]
// Example: pnpm sync:steam 1245620 1086940
import "dotenv/config";
import { prisma } from "@/lib/db";
import { fetchSteamGame } from "@/lib/steam";
import { findSteamCover, igdbConfigured } from "@/lib/igdb";
import { saveGame } from "@/lib/sync";

const appIds = process.argv.slice(2);
const key = process.env.STEAM_API_KEY;

if (appIds.length === 0 || appIds.some((id) => !/^\d+$/.test(id))) {
  console.error(
    "Usage: pnpm sync:steam <appId> [appId...]\nFind the app id in the game's store URL: store.steampowered.com/app/<appId>/",
  );
  process.exit(1);
}
if (!key) {
  console.error("STEAM_API_KEY is not set. Add it to .env (see .env.example).");
  process.exit(1);
}

if (!igdbConfigured()) {
  console.log(
    "Covers skipped: add TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET to .env to fetch them from IGDB.\n",
  );
}

let failed = 0;

for (const appId of appIds) {
  try {
    const game = await fetchSteamGame(appId, key);
    const coverUrl = await findSteamCover(appId).catch((error) => {
      console.warn(`  Cover for ${appId}: ${error instanceof Error ? error.message : error}`);
      return null;
    });
    const result = await saveGame(prisma, "steam", { ...game, externalId: appId }, { coverUrl });
    console.log(
      `✓ ${result.name} (${appId}): ${result.achievements} achievements, ${result.tracks} tracks` +
        (result.removed ? `, ${result.removed} removed` : "") +
        (igdbConfigured() && !result.hasCover ? ", no cover on IGDB" : "") +
        `  ->  /games/steam/${result.slug}`,
    );
  } catch (error) {
    failed++;
    console.error(`✗ ${appId}: ${error instanceof Error ? error.message : error}`);
  }
}

await prisma.$disconnect();
process.exit(failed ? 1 : 0);
