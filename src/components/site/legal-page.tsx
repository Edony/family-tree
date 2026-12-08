import { FilePen } from "lucide-react";
import { Suspense } from "react";
import type { Block, LegalText } from "@/content/legal/legal";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { BackToSettings, Contents, PrintButton } from "./legal-parts";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

function Text({ block }: { block: Block }) {
  if (typeof block === "string") return <p>{block}</p>;
  return (
    <ul className="grid gap-2">
      {block.map((line) => (
        <li key={line} className="flex gap-3">
          <span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-gold" />
          {line}
        </li>
      ))}
    </ul>
  );
}

/**
 * The Privacy policy and the Terms, made to be read: a narrow column of text, numbered sections with their own
 * addresses, and a short table of contents. For visitors and members alike. All the words come from src/content/legal.
 */
export function LegalPage({ text }: { text: LegalText }) {
  const { title, updated, draft, intro, summary, sections } = text;
  const written = sections.length > 0 || Boolean(summary);
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="print:hidden">
        <SiteHeader tone="light" />
      </div>
      <main className="page-wrap flex-1 pt-6 pb-20 sm:pt-10 lg:pt-14">
        <Suspense fallback={null}>
          <BackToSettings />
        </Suspense>

        <div className={cn("mt-2 grid gap-8", written && "lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-14 lg:gap-y-12")}>
          <div className={written ? "lg:col-start-2" : undefined}>
            <header className="grid max-w-read gap-4">
              <h1 className="text-[clamp(2.75rem,7vw,4.5rem)] leading-[1.05] font-light text-forest">{title}</h1>
              {intro && <p className="font-display text-[1.375rem] leading-snug text-pretty text-ink-soft">{intro}</p>}
              <p className="flex flex-wrap items-center gap-x-6 gap-y-1 text-ink-soft">
                <span>
                  Last updated <span className="lining-nums">{formatDate(updated)}</span>
                </span>
                {written && <PrintButton />}
              </p>
            </header>

            {draft && (
              <aside className="mt-8 flex max-w-read items-start gap-3 rounded-lg bg-linen/70 px-5 py-4 text-ink ring-1 ring-walnut/30">
                <FilePen aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-walnut" />
                <p>
                  <span className="font-semibold">Draft.</span>{" "}
                  {written
                    ? "This text is not final yet. Words in [brackets] are still to come."
                    : "The final text is on its way and will be added here."}
                </p>
              </aside>
            )}
          </div>

          {written && (
            <>
              <div className="lg:col-start-1 lg:row-start-2">
                <Contents sections={sections} summary={Boolean(summary)} />
              </div>

              <div className="grid max-w-read gap-12 text-[1.0625rem] leading-relaxed text-ink lg:col-start-2 lg:row-start-2">
                {summary && (
                  <section id="in-short" aria-labelledby="in-short-title" className="scroll-mt-8">
                    <h2 id="in-short-title" className="text-[1.75rem] text-ink">
                      In short
                    </h2>
                    <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                      {summary.map((point) => (
                        <div key={point.title} className="rounded-xl bg-paper p-5 ring-1 ring-line">
                          <dt className="font-display text-xl text-forest">{point.title}</dt>
                          <dd className="mt-1.5 text-pretty text-ink-soft">{point.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}

                {sections.map((section, i) => (
                  <section
                    key={section.id}
                    id={section.id}
                    aria-labelledby={`${section.id}-title`}
                    className="scroll-mt-8"
                  >
                    <h2 id={`${section.id}-title`} className="flex gap-3 text-[1.75rem] leading-tight text-ink">
                      <span className="text-walnut lining-nums">{i + 1}.</span>
                      {section.title}
                    </h2>
                    <div className="mt-4 grid gap-4 text-pretty">
                      {section.body.map((block, at) => (
                        <Text key={at} block={block} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <div className="print:hidden">
        <SiteFooter tone="light" />
      </div>
    </div>
  );
}
