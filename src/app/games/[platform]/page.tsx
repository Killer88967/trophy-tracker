import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlatform, platforms } from "@/lib/site";
import GamesIndex, { GamesIndexSkeleton } from "@/components/games-index";

type Props = PageProps<"/games/[platform]">;

// dynamicParams isn't available with cacheComponents; unknown platforms hit notFound()
export function generateStaticParams() {
  return platforms.map((p) => ({ platform: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform } = await params;
  const p = getPlatform(platform);
  return { title: p ? `${p.name} games` : "Games" };
}

// params is only read inside Suspense so client navigations stay instant
export default function PlatformPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Suspense fallback={<GamesIndexSkeleton />}>
        <PlatformGames params={params} />
      </Suspense>
    </div>
  );
}

async function PlatformGames({ params }: Pick<Props, "params">) {
  const { platform } = await params;
  const p = getPlatform(platform);
  if (!p) notFound();
  return <GamesIndex platform={p.id} />;
}
