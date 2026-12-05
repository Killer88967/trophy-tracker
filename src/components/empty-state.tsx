// Shown wherever a list has nothing in it yet
export default function EmptyState({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-line px-6 py-12">
      <p className="wide text-lg font-bold">{title}</p>
      <div className="mt-2 max-w-[60ch] text-muted">{children}</div>
    </div>
  );
}

export function SyncHint({ platform }: { platform?: string }) {
  if (platform === "psn") {
    return (
      <>
        Find a game’s id with{" "}
        <code className="rounded bg-paper px-1.5 py-0.5 text-sm text-ink">
          pnpm sync:psn --list
        </code>
        , then add it with{" "}
        <code className="rounded bg-paper px-1.5 py-0.5 text-sm text-ink">
          pnpm sync:psn &lt;id&gt;
        </code>
        .
      </>
    );
  }

  return (
    <>
      Add a Steam game with{" "}
      <code className="rounded bg-paper px-1.5 py-0.5 text-sm text-ink">
        pnpm sync:steam &lt;appId&gt;
      </code>
      . The app id is the number in the game’s store URL.
    </>
  );
}
