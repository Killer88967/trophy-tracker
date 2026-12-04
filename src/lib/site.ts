export const site = {
  name: "Trophy Tracker",
  description:
    "Track trophies and achievements across Steam, PlayStation and Xbox, with full guides for every unlock.",
  url: "https://trophy-trackers.vercel.app",
  email: "contact@example.com",
  updated: "December 4, 2026",
};

export const platforms = [
  { id: "steam", name: "Steam" },
  { id: "psn", name: "PlayStation" },
  { id: "xbox", name: "Xbox" },
] as const;

export type PlatformId = (typeof platforms)[number]["id"];

export function getPlatform(id: string) {
  return platforms.find((p) => p.id === id);
}
