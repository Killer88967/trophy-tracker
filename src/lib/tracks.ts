// Groups tiered achievements ("Win 10 games", "Win 100 games", "Win 1,000 games")
// by replacing the number in the description and matching what's left.

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;

export type TrackInput = { externalId: string; description: string | null };

export type DetectedTrack = {
  key: string;
  name: string;
  members: string[]; // externalIds, lowest tier first
};

export function detectTracks(items: TrackInput[]): DetectedTrack[] {
  const groups = new Map<string, { entries: { id: string; value: number }[] }>();

  for (const item of items) {
    if (!item.description) continue;
    const numbers = item.description.match(NUMBER);
    if (!numbers || numbers.length !== 1) continue; // one number only, or it's ambiguous

    const template = item.description.replace(NUMBER, "#").trim();
    // "Win # game" and "Win # games" are the same track
    const key = singular(template.toLowerCase());
    const value = Number(numbers[0].replace(/,/g, ""));

    const group = groups.get(key) ?? { entries: [] };
    group.entries.push({ id: item.externalId, value });
    groups.set(key, group);
  }

  const tracks: DetectedTrack[] = [];
  for (const [key, { entries }] of groups) {
    const distinct = new Set(entries.map((e) => e.value));
    if (entries.length < 2 || distinct.size !== entries.length) continue;

    entries.sort((a, b) => a.value - b.value);
    if (isStorySequence(entries.map((e) => e.value))) continue;

    // Name it after the top tier, which has the plural wording
    const top = items.find((i) => i.externalId === entries.at(-1)!.id)!;

    tracks.push({
      key,
      name: nameFor(top.description!.replace(NUMBER, "#")),
      members: entries.map((e) => e.id),
    });
  }
  return tracks;
}

// Rough singular form for matching only: bosses -> boss, enemies -> enemy, games -> game
function singular(text: string) {
  return text
    .replace(/(ss|x|ch|sh)es\b/g, "$1")
    .replace(/(\w)ies\b/g, "$1y")
    .replace(/([^s])s\b/g, "$1");
}

// "Complete chapter 1 / 2 / 3" is story progress, not a tiered goal
function isStorySequence(values: number[]) {
  return values.at(-1)! <= 12 && values.every((v, i) => i === 0 || v === values[i - 1] + 1);
}

// "Defeat # enemies." -> "Defeat enemies"
function nameFor(template: string) {
  const name = template
    .replace(/#/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s([.,!?])/g, "$1")
    .replace(/[.!]+$/, "")
    .trim();
  return name.charAt(0).toUpperCase() + name.slice(1);
}
