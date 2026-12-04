import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { site } from "@/lib/site";

const legal = [
  { href: "/legal/terms", label: "Terms" },
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/disclaimer", label: "Disclaimer" },
];

export default function Footer() {
  return (
    <Suspense fallback={null}>
      <DynamicFooter />
    </Suspense>
  );
}

async function DynamicFooter() {
  await io();

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {site.name}. Not affiliated with Valve, Sony or Microsoft.
        </p>
        <nav className="flex gap-4">
          {legal.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
