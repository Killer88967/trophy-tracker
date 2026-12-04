export const site = {
  name: "Trophy Tracker",
  description:
    "Track trophies and achievements across Steam, PlayStation and Xbox, with full guides for every unlock.",
  url: "https://trophy-trackers.vercel.app",
  email: "contact@example.com",
  updated: "December 4, 2026",
};

export const platforms = [
  {
    id: "steam",
    name: "Steam",
    label: "PC",
    accent: "from-sky-50 to-blue-700",
  },
  {
    id: "psn",
    name: "PlayStation",
    label: "PS5",
    accent: "from-indigo-50 to-blue-900",
  },
  {
    id: "xbox",
    name: "Xbox",
    label: "Series X|S",
    accent: "from-green-50 to-emerald-800",
  },
] as const;

export type PlatformId = (typeof platforms)[number]["id"];

export function getPlatform(id: string) {
  return platforms.find((p) => p.id === id);
}
