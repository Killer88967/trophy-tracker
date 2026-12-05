// Usage:
//   pnpm sync:psn --list [search]     show games on your PSN account with their ids
//   pnpm sync:psn <id> [id...]        sync trophy lists, e.g. pnpm sync:psn NPWR12345_00
import "dotenv/config";
import { prisma } from "@/lib/db";
import { fetchPsnGame, listPsnTitles, psnLogin } from "@/lib/psn";
import { saveGame } from "@/lib/sync";

const args = process.argv.slice(2);
const npsso = process.env.PSN_NPSSO;

if (!npsso) {
  console.error(
    "PSN_NPSSO is not set. Sign in at playstation.com, then open\n" +
      "https://ca.account.sony.com/api/v1/ssocookie and copy the npsso value into .env.",
  );
  process.exit(1);
}

const auth = await psnLogin(npsso);

if (args[0] === "--list") {
  const search = args.slice(1).join(" ").toLowerCase();
  const titles = (await listPsnTitles(auth)).filter((t) => t.name.toLowerCase().includes(search));
  for (const t of titles) console.log(`${t.id}  ${t.platform.padEnd(9)} ${t.name}`);
  if (titles.length === 0) console.log("No games found on this account.");
  process.exit(0);
}

if (args.length === 0 || args.some((id) => !/^NPWR\d{5}_\d{2}$/.test(id))) {
  console.error(
    "Usage: pnpm sync:psn <id> [id...]  (ids look like NPWR12345_00)\nFind ids with: pnpm sync:psn --list",
  );
  process.exit(1);
}

let failed = 0;

for (const id of args) {
  try {
    const game = await fetchPsnGame(auth, id);
    const result = await saveGame(prisma, "psn", game);
    const rated = game.achievements.some((a) => a.rarity !== null);
    console.log(
      `✓ ${result.name} (${id}): ${result.achievements} trophies, ${result.tracks} tracks` +
        (result.removed ? `, ${result.removed} removed` : "") +
        (rated ? "" : ", no rarity (play it once on this account to get it)") +
        `  ->  /games/psn/${result.slug}`,
    );
  } catch (error) {
    failed++;
    console.error(`✗ ${id}: ${error instanceof Error ? error.message : error}`);
  }
}

await prisma.$disconnect();
process.exit(failed ? 1 : 0);
