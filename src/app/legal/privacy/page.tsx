import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p className="text-sm text-muted">Last updated: {site.updated}</p>

      <p>
        {site.name} is built to collect as little as possible. This policy
        explains what we collect and why.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          We don&apos;t require an account, and we don&apos;t ask for personal
          information.
        </li>
        <li>
          Our hosting provider may keep standard server logs (IP address,
          browser type, pages requested) for security and reliability.
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>We don&apos;t currently use tracking or advertising cookies.</p>

      <h2>Third-party data</h2>
      <p>
        Game and achievement information is fetched from public sources such as
        Steam, PlayStation, Xbox and IGDB. We don&apos;t send them any
        information about you.
      </p>

      <h2>Children</h2>
      <p>
        The site isn&apos;t directed at children under 13, and we don&apos;t
        knowingly collect their data.
      </p>

      <h2>Changes</h2>
      <p>
        If we add accounts, analytics or other features that collect data,
        we&apos;ll update this policy before they launch.
      </p>

      <h2>Contact</h2>
      <p>
        Privacy questions? Email{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </>
  );
}
