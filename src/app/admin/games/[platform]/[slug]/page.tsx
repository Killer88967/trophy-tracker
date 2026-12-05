import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { adminGame } from "@/lib/admin-data";
import { getPlatform } from "@/lib/site";
import AchievementEditor from "../../../achievement-editor";
import { disbandTrack, saveTrack } from "../../../actions";

type Props = PageProps<"/admin/games/[platform]/[slug]">;

export const metadata: Metadata = { title: "Edit guides" };

export default function AdminGamePage({ params }: Props) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link
        href="/admin"
        className="text-sm font-medium text-muted underline underline-offset-2 hover:text-ink"
      >
        All games
      </Link>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-xl bg-line" />}>
        <Editor params={params} />
      </Suspense>
    </div>
  );
}

async function Editor({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const { platform, slug } = await params;
  const p = getPlatform(platform);
  const game = p ? await adminGame(p.id, slug) : null;
  if (!p || !game) notFound();

  return (
    <>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="wide text-3xl font-bold text-balance">{game.name}</h1>
        <Link
          href={`/games/${p.id}/${game.slug}`}
          className="text-sm font-medium text-ink underline underline-offset-2"
        >
          View public page
        </Link>
      </div>
      <p className="mt-1 text-muted">{p.name}</p>

      {game.tracks.length > 0 && (
        <section className="mt-12">
          <h2 className="wide text-2xl font-bold">Progress tracks</h2>
          <p className="mt-2 max-w-[62ch] text-muted">
            Renaming a track, removing an achievement from it or disbanding it locks the track, so
            syncs keep your changes.
          </p>
          <div className="mt-6 space-y-6">
            {game.tracks.map((track) => (
              <div
                key={track.id}
                className="overflow-hidden rounded-xl border border-line bg-paper"
              >
                <form
                  action={saveTrack}
                  className="flex flex-wrap items-center gap-3 border-b border-line bg-mist/60 px-4 py-3 sm:px-5"
                >
                  <input type="hidden" name="id" value={track.id} />
                  <label className="sr-only" htmlFor={`track-${track.id}`}>
                    Track name
                  </label>
                  <input
                    id={`track-${track.id}`}
                    name="name"
                    defaultValue={track.name}
                    required
                    className="min-w-0 flex-1 rounded-md border border-line bg-paper px-3 py-1.5 font-semibold focus:border-ink focus:outline-none"
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="locked"
                      defaultChecked={track.locked}
                      className="size-4 accent-ink"
                    />
                    Locked
                  </label>
                  <button className="rounded-md border border-ink px-3 py-1.5 text-sm font-semibold hover:bg-paper">
                    Save track
                  </button>
                  <button
                    formAction={disbandTrack}
                    className="text-sm font-medium text-alert underline underline-offset-2"
                  >
                    Disband
                  </button>
                </form>
                {track.achievements.map((a) => (
                  <AchievementEditor key={a.id} achievement={a} />
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {game.singles.length > 0 && (
        <section className="mt-12">
          <h2 className="wide text-2xl font-bold">
            {game.tracks.length > 0 ? "Other achievements" : "Achievements"}
          </h2>
          <div className="mt-6 overflow-hidden rounded-xl border border-line bg-paper">
            {game.singles.map((a) => (
              <AchievementEditor key={a.id} achievement={a} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
