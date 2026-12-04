import { ButtonLink } from "@/components/ui";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Stands at an address whose own page has not been built yet, so no link is broken. */
export function ComingPage({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader tone="light" />
      <main className="page-wrap grid flex-1 content-center justify-items-center gap-6 py-20 text-center">
        <h1 className="text-4xl font-light text-forest">{title}</h1>
        <p className="max-w-[28em] text-lg text-ink-soft">{text}</p>
        <ButtonLink variant="outline" href="/">
          Back to the front page
        </ButtonLink>
      </main>
      <SiteFooter tone="light" />
    </div>
  );
}
