import { BookOpenText, Camera, UsersRound } from "lucide-react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { conceptHref } from "@/config/concepts";
import { privacyLevels, privacyOrder } from "@/data/family";
import { landing } from "@/data/landing";
import { DArch, DButton, DLabel, DWordmark } from "./_components/ui";

const homeHref = conceptHref("d", "home");
const aboutIcons = [Camera, BookOpenText, UsersRound];

export default function LandingD() {
  return (
    <>
      {/* Forest green from the very top: bar and hero are one piece */}
      <div className="bg-d-forest text-d-cream">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <DWordmark className="text-[1.8rem] sm:text-[2rem]" />
          <div className="flex items-center gap-2">
            <Link
              href={homeHref}
              className="inline-flex min-h-[48px] items-center rounded-[10px] px-4 text-[17px] font-semibold text-d-cream hover:bg-d-cream/10"
            >
              {landing.cta.login}
            </Link>
            <span className="hidden sm:block">
              <DButton href={homeHref} variant="cream" className="min-h-[48px] px-5">
                {landing.cta.start}
              </DButton>
            </span>
          </div>
        </header>

        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-28 lg:pt-16">
          <div>
            <DLabel light>{landing.hero.kicker}</DLabel>
            <h1 className="mt-6 font-d-display text-[3rem] font-medium leading-[1.02] tracking-tight sm:text-[4.25rem] lg:text-[4.75rem]">
              {landing.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-[20px] leading-relaxed text-d-cream/85">{landing.hero.text}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <DButton href={homeHref} variant="cream">
                {landing.cta.start}
              </DButton>
              <DButton href={homeHref} variant="outline-light">
                {landing.cta.login}
              </DButton>
            </div>
          </div>
          <DArch
            id={landing.hero.photo}
            framed
            eager
            sizes="(min-width: 1024px) 460px, 90vw"
            className="mx-auto aspect-[4/5] w-[86%] max-w-[440px]"
          />
        </section>
      </div>

      <main>
        {/* Three promises, straight under the hero */}
        <section className="border-b border-d-line bg-d-ivory">
          <ul className="mx-auto grid max-w-6xl gap-6 px-5 py-8 md:grid-cols-3 md:gap-10">
            {landing.privacy.promises.map((promise) => (
              <li key={promise.title} className="flex gap-4">
                <span className="mt-2 h-2.5 w-2.5 shrink-0 rotate-45 bg-d-gold" aria-hidden />
                <div>
                  <h2 className="font-d-display text-[1.5rem] font-semibold leading-tight text-d-forest">
                    {promise.title}
                  </h2>
                  <p className="mt-1 text-[16px] leading-relaxed text-d-soft">{promise.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* What it is */}
        <section className="mx-auto max-w-6xl px-5 pt-20 sm:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <DLabel center>{landing.about.kicker}</DLabel>
            <h2 className="mt-5 font-d-display text-[2.5rem] font-semibold leading-[1.06] text-d-forest sm:text-[3.5rem]">
              {landing.about.title}
            </h2>
            <p className="mt-6 text-[20px] leading-relaxed text-d-soft">{landing.about.text}</p>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {landing.about.points.map((point, index) => {
              const Icon = aboutIcons[index];
              return (
                <div key={point.title} className="border-t border-d-gold pt-6 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-d-forest/30 text-d-forest">
                    <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden />
                  </span>
                  <h3 className="mt-4 font-d-display text-[1.75rem] font-semibold leading-tight text-d-forest">
                    {point.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-d-soft">{point.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Private and safe */}
        <section className="mt-20 bg-d-sand sm:mt-28">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            <div>
              <DLabel>{landing.privacy.kicker}</DLabel>
              <h2 className="mt-5 font-d-display text-[2.5rem] font-semibold leading-[1.06] text-d-forest sm:text-[3.4rem]">
                {landing.privacy.title}
              </h2>
              <p className="mt-6 text-[20px] leading-relaxed text-d-ink/85">{landing.privacy.text}</p>
            </div>
            <div>
              <h3 className="font-d-display text-[1.6rem] font-semibold italic leading-snug text-d-forest">
                {landing.privacy.levelsTitle}
              </h3>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {privacyOrder.map((level) => (
                  <li key={level} className="rounded-[16px] border border-d-line bg-d-ivory p-6 shadow-d-card">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-d-forest text-d-gold-light">
                      <PrivacyIcon level={level} className="h-6 w-6" />
                    </span>
                    <p className="mt-4 font-d-display text-[1.6rem] font-semibold leading-tight text-d-forest">
                      {privacyLevels[level].label}
                    </p>
                    <p className="mt-1.5 text-[16px] leading-relaxed text-d-soft">{privacyLevels[level].description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 pt-20 sm:pt-28">
          <div className="text-center">
            <DLabel center>{landing.steps.kicker}</DLabel>
            <h2 className="mt-5 font-d-display text-[2.5rem] font-semibold leading-[1.06] text-d-forest sm:text-[3.5rem]">
              {landing.steps.title}
            </h2>
          </div>
          <ol className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
            {/* A gold thread joining the three steps on wide screens */}
            <span className="absolute left-[16.6%] right-[16.6%] top-10 hidden h-px bg-d-gold md:block" aria-hidden />
            {landing.steps.items.map((step, index) => (
              <li key={step.title} className="relative text-center">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-d-gold bg-d-cream font-d-display text-[2.5rem] font-semibold leading-none text-d-forest">
                  {index + 1}
                </span>
                <h3 className="mt-5 font-d-display text-[1.9rem] font-semibold leading-tight text-d-forest">
                  {step.title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-d-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* For your children */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-24 sm:pt-32 lg:grid-cols-2 lg:gap-20">
          <div className="d-frame mx-3">
            <div className="aspect-[4/3] overflow-hidden rounded-[16px] bg-d-sand">
              <Photo
                id={landing.children.photo}
                sizes="(min-width: 1024px) 520px, 100vw"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div>
            <DLabel>{landing.children.kicker}</DLabel>
            <h2 className="mt-5 font-d-display text-[2.4rem] font-semibold leading-[1.06] text-d-forest sm:text-[3.2rem]">
              {landing.children.title}
            </h2>
            <p className="mt-6 text-[19px] leading-relaxed text-d-soft">{landing.children.text}</p>
          </div>
        </section>

        {/* For your grandparents */}
        <section className="mt-24 bg-d-forest text-d-cream sm:mt-32">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:py-28 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <DLabel light>{landing.grandparents.kicker}</DLabel>
              <h2 className="mt-5 font-d-display text-[2.4rem] font-medium leading-[1.06] sm:text-[3.4rem]">
                {landing.grandparents.title}
              </h2>
              <p className="mt-6 text-[19px] leading-relaxed text-d-cream/85">{landing.grandparents.text}</p>
              <blockquote className="mt-9 border-l border-d-gold-light pl-6">
                <p className="font-d-display text-[1.75rem] font-medium italic leading-snug text-d-gold-light sm:text-[2.1rem]">
                  &ldquo;{landing.grandparents.quote}&rdquo;
                </p>
                <footer className="d-caps mt-3 text-[13px] text-d-cream/80">{landing.grandparents.quoteBy}</footer>
              </blockquote>
            </div>
            <DArch
              id={landing.grandparents.photo}
              framed
              sizes="(min-width: 1024px) 420px, 90vw"
              className="order-first mx-auto aspect-[4/5] w-[80%] max-w-[400px] lg:order-none"
            />
          </div>
        </section>

        {/* Final call to action */}
        <section className="mx-auto max-w-3xl px-5 pt-24 text-center sm:pt-32">
          <span className="mx-auto block h-3 w-3 rotate-45 bg-d-gold" aria-hidden />
          <h2 className="mt-8 font-d-display text-[2.9rem] font-semibold leading-[1.02] text-d-forest sm:text-[4.5rem]">
            {landing.closing.title}
          </h2>
          <p className="mt-4 font-d-display text-[1.6rem] font-medium italic text-d-gold-deep sm:text-[1.9rem]">
            {landing.closing.text}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <DButton href={homeHref}>{landing.cta.start}</DButton>
            <DButton href={homeHref} variant="outline">
              {landing.cta.login}
            </DButton>
          </div>
        </section>
      </main>

      <footer className="mt-24 bg-d-forest-deep text-d-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-5 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
          <DWordmark className="text-[1.6rem]" />
          <p className="text-[16px] text-d-cream/75">{landing.footer}</p>
        </div>
      </footer>
    </>
  );
}
