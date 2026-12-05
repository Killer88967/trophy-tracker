// Steam Web API: achievement schema (needs a key) and global unlock percentages (public)

const STATS = "https://api.steampowered.com/ISteamUserStats";

type SchemaAchievement = {
  name: string;
  displayName: string;
  description?: string;
  hidden: number;
  icon?: string;
};

type SchemaResponse = {
  game?: {
    gameName?: string;
    availableGameStats?: { achievements?: SchemaAchievement[] };
  };
};

type PercentResponse = {
  achievementpercentages?: { achievements?: { name: string; percent: number | string }[] };
};

type StoreResponse = Record<string, { success: boolean; data?: { name?: string } }>;

export type SteamAchievement = {
  externalId: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  hidden: boolean;
  rarity: number | null;
};

export type SteamGame = {
  appId: string;
  name: string;
  achievements: SteamAchievement[];
};

async function getJson<T>(url: string, what: string): Promise<T> {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (res.status === 403)
    throw new Error(`${what}: Steam refused the request. Check STEAM_API_KEY.`);
  if (!res.ok) throw new Error(`${what}: Steam returned ${res.status}.`);
  return res.json() as Promise<T>;
}

export async function fetchSteamGame(appId: string, key: string): Promise<SteamGame> {
  const [schema, percents, store] = await Promise.all([
    getJson<SchemaResponse>(
      `${STATS}/GetSchemaForGame/v2/?key=${key}&appid=${appId}&l=english`,
      "Achievement list",
    ),
    getJson<PercentResponse>(
      `${STATS}/GetGlobalAchievementPercentagesForApp/v2/?gameid=${appId}`,
      "Unlock percentages",
    ).catch(() => ({}) as PercentResponse),
    getJson<StoreResponse>(
      `https://store.steampowered.com/api/appdetails?appids=${appId}&filters=basic`,
      "Store page",
    ).catch(() => ({}) as StoreResponse),
  ]);

  return parseSteamGame(appId, schema, percents, store);
}

// Pure so it can be tested with saved responses
export function parseSteamGame(
  appId: string,
  schema: SchemaResponse,
  percents: PercentResponse,
  store: StoreResponse,
): SteamGame {
  const list = schema.game?.availableGameStats?.achievements ?? [];
  if (list.length === 0)
    throw new Error(`App ${appId} has no achievements, or the app id is wrong.`);

  const rarity = new Map<string, number>();
  for (const p of percents.achievementpercentages?.achievements ?? []) {
    const value = Number(p.percent);
    if (Number.isFinite(value)) rarity.set(p.name, Math.round(value * 10) / 10);
  }

  // The store name is the public one; gameName in the schema is sometimes an internal codename
  const name = store[appId]?.data?.name ?? schema.game?.gameName ?? `App ${appId}`;

  return {
    appId,
    name,
    achievements: list.map((a) => ({
      externalId: a.name,
      name: a.displayName.trim(),
      description: a.description?.trim() || null,
      iconUrl: a.icon ?? null,
      hidden: a.hidden === 1,
      rarity: rarity.get(a.name) ?? null,
    })),
  };
}
