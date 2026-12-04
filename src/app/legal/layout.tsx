export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 text-[15px] leading-7 text-ink/85 [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2 [&_h1]:wide [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-ink [&_h2]:wide [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:mb-1 [&_p]:mb-4 [&_p]:max-w-[68ch] [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6">
      {children}
    </article>
  );
}
