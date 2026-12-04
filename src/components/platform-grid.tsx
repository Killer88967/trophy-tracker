import Link from "next/link";
import { platforms } from "@/lib/site";

export default function PlatformGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {platforms.map((p) => (
        <Link
          key={p.id}
          href={`/games/${p.id}`}
          className={`group rounded-2xl bg-linear-to-br ${p.accent} p-6 transition hover:-translate-y-1 hover:shadow-xl`}
        >
          <p className="text-sm font-medium text-white/70">{p.label}</p>
          <p className="mt-1 text-2xl font-bold">{p.name}</p>
          <p className="mt-8 text-sm text-white/80 group-hover:text-white">
            Browse games →
          </p>
        </Link>
      ))}
    </div>
  );
}
