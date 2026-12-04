import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <>
      <h1>Terms of Service</h1>
      <p className="text-sm text-muted">Last updated: {site.updated}</p>

      <p>
        By using {site.name} you agree to these terms. If you don&apos;t agree,
        please don&apos;t use the site.
      </p>

      <h2>Use of the site</h2>
      <p>
        {site.name} provides achievement and trophy information and guides for
        personal, non-commercial use. You agree not to scrape, overload or
        disrupt the site, or use it for anything unlawful.
      </p>

      <h2>Accuracy</h2>
      <p>
        Achievement data comes from third-party platforms, and guides are
        written by people. We try to keep everything accurate, but games get
        patched and things change. We can&apos;t guarantee any guide will work
        for you.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The site&apos;s design, code and original guide content belong to{" "}
        {site.name}. Game names, icons and achievement data belong to their
        respective owners. See our <a href="/legal/disclaimer">Disclaimer</a>.
      </p>

      <h2>No warranty</h2>
      <p>
        The site is provided &quot;as is&quot; without warranties of any kind.
        To the fullest extent permitted by law, {site.name} is not liable for
        any damages arising from your use of the site.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms. Continued use after changes means you accept
        the updated terms.
      </p>

      <h2>Contact</h2>
      <p>
        Questions? Email <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </>
  );
}
