import Link from "next/link";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { conceptHref } from "@/config/concepts";
import { privacyLevels, privacyOrder } from "@/data/family";
import { landing } from "@/data/landing";
import { AButton, AKicker, AOrnament, APrint, AWordmark } from "./_components/ui";

const numerals = ["I", "II", "III"];
const homeHref = conceptHref("a", "home");

export default function LandingA() {
  return (
    <>
      {/* Masthead */}
      <header className="border-b border-a-rule">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <AWordmark className="text-[1.75rem] sm:text-[2rem]" />
          <Link
            href={homeHref}
            className="a-caps flex min-h-[48px] items-center px-2 text-[14px] font-semibold text-a-ink underline decoration-a-accent underline-offset-[6px] hover:text-a-accent"
          >
            {landing.cta.login}
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pt-14 sm:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <AKicker>{landing.hero.kicker}</AKicker>
            <h1 className="mt-5 font-a-display text-[2.6rem] leading-[1.06] tracking-tight sm:text-[4rem] lg:text-[4.75rem]">
              {landing.hero.title}
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-[20px] leading-relaxed text-a-ink/85 sm:text-[22px]">
              {landing.hero.text}
            </p>
            <div className="mt-9 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
              <AButton href={homeHref}>{landing.cta.start}</AButton>
              <AButton href={homeHref} variant="outline">
                {landing.cta.login}
              </AButton>
            </div>
          </div>
          <APrint
            id={landing.hero.photo}
            ratio="aspect-[4/3] sm:aspect-[16/9]"
            caption={landing.hero.caption}
            sizes="(min-width: 1152px) 1100px, 100vw"
            eager
            className="mt-14 sm:mt-20"
          />
        </section>

        {/* What it is */}
        <section className="mx-auto mt-24 max-w-6xl px-5 sm:mt-32">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <AKicker>{landing.about.kicker}</AKicker>
              <h2 className="mt-4 font-a-display text-[2.1rem] leading-[1.12] sm:text-[2.8rem]">
                {landing.about.title}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="a-dropcap text-[20px] leading-[1.75] sm:text-[21px]">{landing.about.text}</p>
              <dl className="mt-10 border-t border-a-rule">
                {landing.about.points.map((point) => (
                  <div key={point.title} className="grid gap-1 border-b border-a-rule py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                    <dt className="font-a-display text-[22px] italic">{point.title}</dt>
                    <dd className="text-a-ink/85">{point.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Private and safe */}
        <section className="mt-24 border-y border-a-rule bg-a-page sm:mt-32">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <AKicker>{landing.privacy.kicker}</AKicker>
              <h2 className="mt-4 font-a-display text-[2.1rem] leading-[1.12] sm:text-[3rem]">
                {landing.privacy.title}
              </h2>
              <p className="mt-6 text-[20px] leading-relaxed text-a-ink/85">{landing.privacy.text}</p>
            </div>

            <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
              {landing.privacy.promises.map((promise) => (
                <div key={promise.title} className="border-t-2 border-a-ink pt-5">
                  <h3 className="font-a-display text-[24px] leading-tight">{promise.title}</h3>
                  <p className="mt-3 text-a-ink/85">{promise.text}</p>
                </div>
              ))}
            </div>

            <div className="mx-auto mt-16 max-w-3xl">
              <h3 className="text-center font-a-display text-[24px] italic">{landing.privacy.levelsTitle}</h3>
              <ul className="mt-6">
                {privacyOrder.map((level) => (
                  <li key={level} className="border-b border-a-rule py-5">
                    <div className="flex items-baseline gap-3">
                      <PrivacyIcon level={level} className="h-5 w-5 shrink-0 translate-y-1 text-a-accent" />
                      <span className="font-a-display text-[22px]">{privacyLevels[level].label}</span>
                      <span className="a-leader hidden sm:block" />
                    </div>
                    <p className="mt-1 pl-8 text-a-ink/85">{privacyLevels[level].description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto mt-24 max-w-6xl px-5 sm:mt-32">
          <div className="text-center">
            <AKicker>{landing.steps.kicker}</AKicker>
            <h2 className="mt-4 font-a-display text-[2.1rem] leading-[1.12] sm:text-[3rem]">{landing.steps.title}</h2>
          </div>
          <ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
            {landing.steps.items.map((step, index) => (
              <li key={step.title} className="text-center">
                <span className="font-a-display text-[4rem] italic leading-none text-a-accent">{numerals[index]}</span>
                <h3 className="mt-4 font-a-display text-[26px] leading-tight">{step.title}</h3>
                <p className="mx-auto mt-3 max-w-sm text-a-ink/85">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <AOrnament className="mx-auto mt-24 max-w-6xl px-5 sm:mt-32" />

        {/* For your children */}
        <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-28">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <APrint
              id={landing.children.photo}
              ratio="aspect-[4/3]"
              caption={landing.children.caption}
              sizes="(min-width: 1024px) 620px, 100vw"
              className="lg:col-span-7 lg:-rotate-1"
            />
            <div className="lg:col-span-5">
              <AKicker>{landing.children.kicker}</AKicker>
              <h2 className="mt-4 font-a-display text-[2rem] leading-[1.12] sm:text-[2.6rem]">
                {landing.children.title}
              </h2>
              <p className="mt-6 text-a-ink/85">{landing.children.text}</p>
            </div>
          </div>
        </section>

        {/* For your grandparents */}
        <section className="mx-auto mt-24 max-w-6xl px-5 sm:mt-32">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <AKicker>{landing.grandparents.kicker}</AKicker>
              <h2 className="mt-4 font-a-display text-[2rem] leading-[1.12] sm:text-[2.6rem]">
                {landing.grandparents.title}
              </h2>
              <p className="mt-6 text-a-ink/85">{landing.grandparents.text}</p>
              <blockquote className="mt-8 border-l-2 border-a-accent pl-6">
                <p className="font-a-display text-[24px] italic leading-snug sm:text-[28px]">
                  &ldquo;{landing.grandparents.quote}&rdquo;
                </p>
                <footer className="a-caps mt-3 text-[13px] text-a-soft">{landing.grandparents.quoteBy}</footer>
              </blockquote>
            </div>
            <APrint
              id={landing.grandparents.photo}
              ratio="aspect-[4/5]"
              caption={landing.grandparents.caption}
              sizes="(min-width: 1024px) 520px, 100vw"
              className="order-first mx-auto w-full max-w-md lg:order-none lg:col-span-6 lg:rotate-1"
            />
          </div>
        </section>

        {/* Final call to action */}
        <section className="mx-auto mt-24 max-w-4xl px-5 text-center sm:mt-32">
          <AOrnament />
          <h2 className="mt-14 font-a-display text-[2.4rem] leading-[1.08] sm:text-[3.75rem]">
            {landing.closing.title}
          </h2>
          <p className="mt-5 font-a-display text-[22px] italic text-a-soft sm:text-[26px]">{landing.closing.text}</p>
          <div className="mt-9 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
            <AButton href={homeHref}>{landing.cta.start}</AButton>
            <AButton href={homeHref} variant="outline">
              {landing.cta.login}
            </AButton>
          </div>
        </section>
      </main>

      <footer className="mt-24 border-t border-a-rule">
        <div className="mx-auto max-w-6xl px-5 py-10 text-center">
          <AWordmark className="text-2xl" />
          <p className="mt-2 text-[16px] italic text-a-soft">{landing.footer}</p>
        </div>
      </footer>
    </>
  );
}
