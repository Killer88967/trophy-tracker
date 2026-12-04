import Link from "next/link";
import { site } from "@/lib/site";
import PlatformGrid from "@/components/platform-grid";

const features = [
  {
    title: "Every platform",
    body: "Steam, PlayStation and Xbox in one place. Pick your device and go.",
  },
  {
    title: "Progress chains",
    body: "Tiered unlocks like 10 / 100 / 1,000 kills are grouped into one goal, so you always know what's next.",
  },
  {
    title: "Full guides",
    body: "Tap any achievement for exact requirements, step-by-step instructions and missable warnings.",
  },
  {
    title: "Rarity stats",
    body: "See how rare each unlock is before you sink hours into it.",
  },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,197,66,0.15),transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 text-center sm:py-32">
          <p className="mb-4 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
            Steam · PlayStation · Xbox
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            Every trophy. Every achievement.{" "}
            <span className="text-gold">One place.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted">
            {site.description}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/games"
              className="rounded-lg bg-gold px-6 py-3 font-semibold text-black transition hover:brightness-110"
            >
              Browse games
            </Link>
            <a
              href="#features"
              className="rounded-lg border border-border px-6 py-3 font-semibold transition hover:bg-surface"
            >
              How it works
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="mb-8 text-2xl font-bold">Choose your platform</h2>
        <PlatformGrid />
      </section>

      <section id="features" className="border-t border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="mb-10 text-2xl font-bold">Built for completionists</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-border bg-bg p-6"
              >
                <h3 className="font-semibold text-gold">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h2 className="text-3xl font-bold">Go for the platinum.</h2>
        <p className="mt-3 text-muted">
          Pick a game and see exactly what it takes.
        </p>
        <Link
          href="/games"
          className="mt-8 inline-block rounded-lg bg-gold px-6 py-3 font-semibold text-black transition hover:brightness-110"
        >
          Start browsing
        </Link>
      </section>
    </>
  );
}
