"use client";

import { useActionState } from "react";
import { formatRarity } from "@/lib/rarity";
import type { AdminAchievement } from "@/lib/admin-data";
import { removeFromTrack, saveAchievement, type SaveState } from "./actions";

export default function AchievementEditor({ achievement }: { achievement: AdminAchievement }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveAchievement, {});
  const fieldId = `steps-${achievement.id}`;

  return (
    <div className="border-b border-line px-4 py-5 last:border-b-0 sm:px-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-semibold">{achievement.name}</h3>
        <span className="text-sm text-muted tabular-nums">
          {achievement.rarity === null ? "No rarity data" : formatRarity(achievement.rarity)}
          {achievement.hidden && ", hidden"}
        </span>
      </div>
      <p className="mt-0.5 text-sm text-muted">{achievement.description ?? "No description."}</p>

      <form action={action} className="mt-4">
        <input type="hidden" name="id" value={achievement.id} />
        <label htmlFor={fieldId} className="text-sm font-semibold">
          Guide steps{" "}
          <span className="font-normal text-muted">(one per line, leave empty for no guide)</span>
        </label>
        <textarea
          id={fieldId}
          name="steps"
          rows={Math.max(3, achievement.steps.length + 1)}
          defaultValue={achievement.steps.join("\n")}
          className="mt-1.5 block w-full rounded-md border border-line bg-paper px-3 py-2 text-[15px] leading-relaxed focus:border-ink focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="missable"
              defaultChecked={achievement.missable}
              className="size-4 accent-ink"
            />
            Missable
          </label>
          <button
            disabled={pending}
            className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/85 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save"}
          </button>
          {achievement.trackId && (
            <button
              formAction={removeFromTrack}
              className="text-sm font-medium text-muted underline underline-offset-2 hover:text-ink"
            >
              Remove from track
            </button>
          )}
          <span role="status" className="text-sm">
            {state.error ? (
              <span className="font-medium text-alert">{state.error}</span>
            ) : (
              state.saved && !pending && <span className="text-muted">Saved</span>
            )}
          </span>
        </div>
      </form>
    </div>
  );
}
