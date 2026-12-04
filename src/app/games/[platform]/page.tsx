import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlatform, platforms } from "@/lib/site";

type Props = { params: Promise<{ platform: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return platforms.map((p) => ({ platform: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform } = await params;
  const p = getPlatform(platform);
  return { title: p ? `${p.name} games` : "Games" };
}

export default async function PlatformPage({ params }: Props) {
  const { platform } = await params;
  const p = getPlatform(platform);
  if (!p) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <Link href="/games" className="text-sm text-muted hover:text-white">
        ← All platforms
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{p.name} games</h1>

      <input
        type="search"
        placeholder={`Search ${p.name} games...`}
        disabled
        className="mt-8 w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm placeholder:text-muted disabled:opacity-60"
      />

      <div className="mt-10 rounded-xl border border-dashed border-border p-12 text-center text-muted">
        Games will show here once sync is set up.
      </div>
    </div>
  );
}
