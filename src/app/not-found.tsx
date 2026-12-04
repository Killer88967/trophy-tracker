import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24 sm:py-32">
      <p className="wide text-7xl font-bold text-line sm:text-9xl">404</p>
      <h1 className="wide mt-6 text-3xl font-bold">This page doesn’t exist</h1>
      <p className="mt-3 max-w-[50ch] text-muted">
        The link may be broken, or the game isn’t on that platform. Search for it in the bar above, or
        go back to the home page.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink/85"
      >
        Go to the home page
      </Link>
    </div>
  );
}
