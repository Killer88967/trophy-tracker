import type { PlatformId } from "./site";

// What pages render. data.ts maps database rows into these shapes.

export type GameSummary = {
  platform: PlatformId;
  slug: string;
  name: string;
  coverUrl: string | null;
  achievementCount: number;
};

export type AchievementView = {
  id: string;
  anchor: string; // URL hash, e.g. #ach-win-10-games
  name: string;
  description: string | null;
  iconUrl: string | null;
  rarity: number | null;
  hidden: boolean;
  missable: boolean;
  steps: string[]; // empty until a guide is written
};

export type TrackView = {
  id: string;
  name: string;
  tiers: AchievementView[];
};

export type GameDetail = GameSummary & {
  externalId: string;
  tracks: TrackView[];
  singles: AchievementView[];
  otherPlatforms: PlatformId[];
};

export type FeaturedTrack = { game: GameSummary; track: TrackView };

export type HardUnlock = { game: GameSummary; achievement: AchievementView };
