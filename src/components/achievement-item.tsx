import Image from "next/image";
import { bandFor, bands } from "@/lib/rarity";
import type { AchievementView } from "@/lib/types";
import RarityBar from "@/components/rarity-bar";

// One achievement. Tapping it opens the guide.
type Props = {
  achievement: AchievementView;
  // e.g. "Elden Ring achievement" or "Helldivers 2 trophy", for the YouTube search
  searchContext: string;
};

export default function AchievementItem({ achievement, searchContext }: Props) {
  const videoSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${searchContext} ${achievement.name} guide`,
  )}`;
  const band = achievement.rarity === null ? null : bands[bandFor(achievement.rarity)];

  return (
    <details
      id={achievement.anchor}
      className="group scroll-mt-32 border-b border-line last:border-b-0"
    >
      <summary className="grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-4 transition-colors hover:bg-mist sm:grid-cols-[auto_1fr_12rem_auto] sm:px-5">
        <span className="col-start-1 row-start-1">
          {achievement.iconUrl ? (
            <Image
              src={achievement.iconUrl}
              alt=""
              width={40}
              height={40}
              className="size-10 rounded-md bg-line"
            />
          ) : (
            <span
              className={`block size-3 rounded-full ${band?.color ?? "bg-line"}`}
              title={band?.label}
            />
          )}
        </span>
        <span className="col-start-2 row-start-1 min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold">{achievement.name}</span>
            {achievement.missable && (
              <span className="rounded-full border border-alert px-2 text-xs font-medium text-alert">
                Missable
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-sm text-muted">
            {achievement.description ??
              (achievement.hidden ? "Hidden achievement. Open it for details." : "No description.")}
          </span>
        </span>
        <span className="col-span-2 col-start-2 row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
          <RarityBar rarity={achievement.rarity} />
        </span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="col-start-3 row-start-1 size-5 text-muted transition-transform group-open:rotate-180 sm:col-start-4"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>

      <div className="px-4 pb-5 sm:pl-[4.75rem]">
        {achievement.steps.length > 0 ? (
          <>
            <h3 className="text-sm font-semibold">How to unlock it</h3>
            <ol className="mt-2 max-w-[68ch] list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink/85 marker:text-muted">
              {achievement.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        ) : (
          <p className="max-w-[68ch] text-[15px] text-muted">
            {achievement.hidden && !achievement.description
              ? "Steam keeps this one secret until it’s unlocked, and there’s no guide for it yet."
              : "No guide for this one yet."}
          </p>
        )}
        <a
          href={videoSearch}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm font-medium text-ink underline underline-offset-2"
        >
          Find a video guide on YouTube
        </a>
      </div>
    </details>
  );
}
