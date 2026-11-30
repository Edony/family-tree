import Link from "next/link";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { conceptHref } from "@/config/concepts";
import { privacyLevels, privacyOrder } from "@/data/family";
import { landing } from "@/data/landing";
import { getMemory } from "@/lib/memories";
import { CButton, CLabel, CWordmark } from "./_components/ui";

const homeHref = conceptHref("c", "home");
const stripIds = ["wedding-day-1963", "the-lake-1975", "grandpas-workshop-2003", "eighty-five-candles-2026"];

export default function LandingC() {
  const strip = stripIds.map((id) => getMemory(id));

  return (
    <>
      {/* Hero: one photograph, full screen */}
      <section className="relative flex min-h-[calc(100svh-var(--proto-bar))] flex-col">
        <Photo
          id={landing.hero.photo}
          sizes="100vw"
          eager
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="c-scrim-deep absolute inset-0" aria-hidden />

        <header className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-10">
          <CWordmark className="text-[14px] drop-shadow-[0_1px_6px_rgb(0_0_0/0.7)] sm:text-[15px]" />
          <Link
            href={homeHref}
            className="inline-flex min-h-[48px] items-center rounded-full border border-c-ink/60 bg-black/25 px-6 text-[17px] font-medium backdrop-blur-sm hover:bg-black/45"
          >
            {landing.cta.login}
          </Link>
        </header>

        <div className="relative z-10 mt-auto px-5 pb-12 pt-24 sm:px-10 sm:pb-16">
          <CLabel className="text-c-accent">{landing.hero.kicker}</CLabel>
          <h1 className="mt-4 max-w-5xl text-[2.6rem] font-light leading-[1.04] tracking-tight sm:text-[4.25rem] lg:text-[5.25rem]">
            {landing.hero.title}
          </h1>
          <p className="mt-6 max-w-xl text-[19px] text-c-ink/90 sm:text-[21px]">{landing.hero.text}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <CButton href={homeHref}>{landing.cta.start}</CButton>
            <CButton href={homeHref} variant="ghost">
              {landing.cta.login}
            </CButton>
          </div>
        </div>
      </section>

      <main>
        {/* What it is */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-10 sm:py-32">
          <CLabel>{landing.about.kicker}</CLabel>
          <h2 className="mt-5 max-w-4xl text-[2.1rem] font-light leading-[1.12] tracking-tight sm:text-[3.5rem]">
            {landing.about.title}
          </h2>
          <p className="mt-7 max-w-2xl text-c-muted">{landing.about.text}</p>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {landing.about.points.map((point) => (
              <div key={point.title} className="border-t border-c-line pt-5">
                <h3 className="text-[23px] font-normal">{point.title}</h3>
                <p className="mt-2 text-c-muted">{point.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* A strip of memories, edge to edge */}
        <div className="grid grid-cols-2 gap-1 lg:grid-cols-4">
          {strip.map((memory) => (
            <figure key={memory.id} className="relative aspect-[4/5] overflow-hidden bg-c-raise">
              <Photo
                id={memory.cover}
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="c-scrim absolute inset-0" aria-hidden />
              <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <span className="c-label block text-c-ink/80">{memory.date.slice(0, 4)}</span>
                <span className="mt-1 block text-[17px] font-light leading-tight sm:text-[21px]">{memory.title}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Private and safe */}
        <section className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-10 sm:py-32 lg:grid-cols-2 lg:gap-20">
          <div>
            <CLabel>{landing.privacy.kicker}</CLabel>
            <h2 className="mt-5 text-[2.1rem] font-light leading-[1.12] tracking-tight sm:text-[3.25rem]">
              {landing.privacy.title}
            </h2>
            <p className="mt-7 text-c-muted">{landing.privacy.text}</p>
            <ul className="mt-10 space-y-7">
              {landing.privacy.promises.map((promise) => (
                <li key={promise.title} className="border-l border-c-accent pl-5">
                  <h3 className="text-[21px] font-normal">{promise.title}</h3>
                  <p className="mt-1 text-c-muted">{promise.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <CLabel className="text-c-accent">{landing.privacy.levelsTitle}</CLabel>
            <ul className="mt-5">
              {privacyOrder.map((level) => (
                <li key={level} className="flex gap-5 border-t border-c-line py-6 last:border-b">
                  <PrivacyIcon level={level} className="mt-1 h-7 w-7 shrink-0 text-c-accent" />
                  <div>
                    <p className="text-[23px] font-normal leading-tight">{privacyLevels[level].label}</p>
                    <p className="mt-1.5 text-c-muted">{privacyLevels[level].description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-c-line bg-c-raise">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-10 sm:py-28">
            <CLabel>{landing.steps.kicker}</CLabel>
            <h2 className="mt-5 text-[2.1rem] font-light leading-[1.12] tracking-tight sm:text-[3.25rem]">
              {landing.steps.title}
            </h2>
            <ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
              {landing.steps.items.map((step, index) => (
                <li key={step.title}>
                  <span className="text-[4.5rem] font-extralight leading-none text-c-accent">0{index + 1}</span>
                  <h3 className="mt-4 text-[24px] font-normal leading-tight">{step.title}</h3>
                  <p className="mt-2 text-c-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* For your children */}
        <section className="relative flex min-h-[86svh] items-end">
          <Photo id={landing.children.photo} sizes="100vw" className="absolute inset-0 h-full w-full object-cover" />
          <div className="c-scrim-deep absolute inset-0" aria-hidden />
          <div className="relative z-10 max-w-3xl px-5 pb-14 pt-40 sm:px-10 sm:pb-20">
            <CLabel className="text-c-accent">{landing.children.kicker}</CLabel>
            <h2 className="mt-4 text-[2.1rem] font-light leading-[1.1] tracking-tight sm:text-[3.5rem]">
              {landing.children.title}
            </h2>
            <p className="mt-6 max-w-xl text-c-ink/90">{landing.children.text}</p>
          </div>
        </section>

        {/* For your grandparents */}
        <section className="relative mt-1 flex min-h-[86svh] items-end justify-end">
          <Photo id={landing.grandparents.photo} sizes="100vw" className="absolute inset-0 h-full w-full object-cover" />
          <div className="c-scrim-deep absolute inset-0" aria-hidden />
          <div className="relative z-10 max-w-3xl px-5 pb-14 pt-40 sm:px-10 sm:pb-20">
            <CLabel className="text-c-accent">{landing.grandparents.kicker}</CLabel>
            <h2 className="mt-4 text-[2.1rem] font-light leading-[1.1] tracking-tight sm:text-[3.5rem]">
              {landing.grandparents.title}
            </h2>
            <p className="mt-6 max-w-xl text-c-ink/90">{landing.grandparents.text}</p>
            <blockquote className="mt-8 border-l border-c-accent pl-5">
              <p className="text-[22px] font-light italic leading-snug sm:text-[26px]">
                &ldquo;{landing.grandparents.quote}&rdquo;
              </p>
              <footer className="c-label mt-3 text-c-muted">{landing.grandparents.quoteBy}</footer>
            </blockquote>
          </div>
        </section>

        {/* Final call to action */}
        <section className="relative mt-1 flex min-h-[80svh] items-center justify-center text-center">
          <Photo id={landing.closing.photo} sizes="100vw" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-c-bg/70" aria-hidden />
          <div className="relative z-10 px-5 py-24">
            <h2 className="mx-auto max-w-4xl text-[2.5rem] font-light leading-[1.05] tracking-tight sm:text-[4.5rem]">
              {landing.closing.title}
            </h2>
            <p className="mt-5 text-[21px] text-c-ink/90">{landing.closing.text}</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <CButton href={homeHref} variant="accent">
                {landing.cta.start}
              </CButton>
              <CButton href={homeHref} variant="ghost">
                {landing.cta.login}
              </CButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col items-center gap-3 px-5 py-10 text-center sm:flex-row sm:justify-between sm:px-10 sm:text-left">
        <CWordmark className="text-[13px]" />
        <p className="text-[15px] text-c-muted">{landing.footer}</p>
      </footer>
    </>
  );
}
