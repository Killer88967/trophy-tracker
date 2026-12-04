import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-32 text-center">
      <p className="text-6xl font-black text-gold">404</p>
      <h1 className="mt-4 text-2xl font-bold">Achievement not found</h1>
      <p className="mt-2 text-muted">
        This page doesn&apos;t exist, or it&apos;s hidden.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-lg border border-border px-5 py-2.5 hover:bg-surface"
      >
        Back home
      </Link>
    </div>
  );
}
