import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <>
      <h1>Disclaimer</h1>
      <p className="text-sm text-muted">Last updated: {site.updated}</p>

      <h2>No affiliation</h2>
      <p>
        {site.name} is an independent fan project. It is not affiliated with,
        endorsed by or sponsored by Valve Corporation, Sony Interactive
        Entertainment, Microsoft or any game publisher.
      </p>

      <h2>Trademarks</h2>
      <p>
        Steam is a trademark of Valve Corporation. PlayStation and PS5 are
        trademarks of Sony Interactive Entertainment Inc. Xbox is a trademark of
        Microsoft Corporation. All game titles, artwork, icons and achievement
        names belong to their respective owners and are used for identification
        purposes only.
      </p>

      <h2>Takedown requests</h2>
      <p>
        If you&apos;re a rights holder and want something removed, email{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a> and we&apos;ll respond
        promptly.
      </p>
    </>
  );
}
