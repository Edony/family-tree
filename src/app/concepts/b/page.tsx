import { BookOpenText, Camera, Check, Lock, ShieldCheck, UsersRound } from "lucide-react";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { conceptHref } from "@/config/concepts";
import { home, privacyLevels, privacyOrder } from "@/data/family";
import { landing } from "@/data/landing";
import { getPerson } from "@/lib/memories";
import { BAvatar, BButton, BLabel, BPrivacyChip, BWordmark } from "./_components/ui";

const homeHref = conceptHref("b", "home");
const aboutIcons = [Camera, BookOpenText, UsersRound];

export default function LandingB() {
  const sofia = getPerson("sofia");
  const leo = getPerson("leo");

  return (
    <>
      {/* Top bar */}
      <header className="sticky top-[var(--proto-bar)] z-30 border-b border-b-line bg-b-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <BWordmark className="text-[24px]" />
          <div className="flex items-center gap-2">
            <Link
              href={homeHref}
              className="inline-flex min-h-[48px] items-center rounded-full px-5 text-[17px] font-bold text-b-ink hover:bg-b-accent-soft"
            >
              {landing.cta.login}
            </Link>
            <span className="hidden sm:block">
              <BButton href={homeHref} className="min-h-[48px]">
                {landing.cta.start}
              </BButton>
            </span>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-8 pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-b-accent-soft px-4 py-2 text-[15px] font-bold text-b-accent-deep">
              <Lock className="h-4 w-4" aria-hidden />
              {landing.hero.kicker}
            </span>
            <h1 className="mt-6 text-[2.5rem] font-extrabold leading-[1.08] tracking-tight sm:text-[3.4rem] lg:text-[3.75rem]">
              {landing.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-[20px] leading-relaxed text-b-muted">{landing.hero.text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <BButton href={homeHref}>{landing.cta.start}</BButton>
              <BButton href={homeHref} variant="outline">
                {landing.cta.login}
              </BButton>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[16px] font-semibold text-b-muted">
              {landing.privacy.promises.map((promise) => (
                <li key={promise.title} className="inline-flex items-center gap-2">
                  <Check className="h-5 w-5 text-b-accent" aria-hidden />
                  {promise.title}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md pb-10 lg:max-w-none">
            <div className="aspect-[4/5] overflow-hidden rounded-[2.25rem] shadow-b-float">
              <Photo
                id={landing.hero.photo}
                sizes="(min-width: 1024px) 520px, 100vw"
                eager
                className="h-full w-full object-cover"
              />
            </div>
            {/* Two small cards floating over the photo, hinting at the product */}
            <div className="absolute -left-2 top-8 rounded-2xl bg-b-card px-4 py-3 shadow-b-float sm:-left-8">
              <BPrivacyChip level="family" />
              <p className="mt-2 text-[14px] font-semibold text-b-muted">Seen by 7 family members</p>
            </div>
            <div className="absolute -right-1 bottom-0 flex max-w-[17rem] items-start gap-3 rounded-2xl bg-b-card p-4 shadow-b-float sm:-right-6">
              <BAvatar person={sofia} className="h-10 w-10" />
              <p className="text-[15px] leading-snug">
                <span className="font-bold">{sofia.firstName}</span>{" "}
                <span className="text-b-muted">Grandma, I have read this three times.</span>
              </p>
            </div>
          </div>
        </section>

        {/* What it is */}
        <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-28">
          <div className="mx-auto max-w-3xl text-center">
            <BLabel>{landing.about.kicker}</BLabel>
            <h2 className="mt-3 text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.6rem]">
              {landing.about.title}
            </h2>
            <p className="mt-5 text-[19px] text-b-muted">{landing.about.text}</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {landing.about.points.map((point, index) => {
              const Icon = aboutIcons[index];
              return (
                <div key={point.title} className="rounded-[1.75rem] bg-b-card p-7 shadow-b-card">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-b-accent-soft text-b-accent-deep">
                    <Icon className="h-7 w-7" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-[22px] font-extrabold tracking-tight">{point.title}</h3>
                  <p className="mt-2 text-b-muted">{point.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Private and safe */}
        <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-28">
          <div className="grid gap-10 rounded-[2.25rem] bg-b-accent-soft p-6 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
            <div>
              <BLabel>{landing.privacy.kicker}</BLabel>
              <h2 className="mt-3 text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.6rem]">
                {landing.privacy.title}
              </h2>
              <p className="mt-5 text-[19px] text-b-ink/80">{landing.privacy.text}</p>
              <ul className="mt-8 space-y-5">
                {landing.privacy.promises.map((promise) => (
                  <li key={promise.title} className="flex gap-4">
                    <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-b-accent" aria-hidden />
                    <div>
                      <h3 className="text-[19px] font-extrabold">{promise.title}</h3>
                      <p className="text-b-ink/80">{promise.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[19px] font-extrabold">{landing.privacy.levelsTitle}</h3>
              <ul className="mt-5 space-y-3">
                {privacyOrder.map((level) => (
                  <li key={level} className="flex gap-4 rounded-2xl bg-b-card p-5 shadow-b-card">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-b-accent text-white">
                      <PrivacyIcon level={level} className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-[18px] font-extrabold">{privacyLevels[level].label}</p>
                      <p className="text-[16px] leading-snug text-b-muted">{privacyLevels[level].description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-28">
          <div className="text-center">
            <BLabel>{landing.steps.kicker}</BLabel>
            <h2 className="mt-3 text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.6rem]">
              {landing.steps.title}
            </h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {landing.steps.items.map((step, index) => (
              <li key={step.title} className="rounded-[1.75rem] bg-b-card p-7 shadow-b-card">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-b-accent text-[24px] font-extrabold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-[22px] font-extrabold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-b-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* For your children */}
        <section className="mx-auto mt-20 grid max-w-6xl items-center gap-10 px-5 sm:mt-28 lg:grid-cols-2 lg:gap-16">
          <div className="relative pb-8">
            <div className="aspect-[4/3] overflow-hidden rounded-[2.25rem] shadow-b-card">
              <Photo id={landing.children.photo} sizes="(min-width: 1024px) 540px, 100vw" className="h-full w-full object-cover" />
            </div>
            <div className="absolute bottom-0 left-4 flex items-center gap-3 rounded-2xl bg-b-card p-3 pr-5 shadow-b-float sm:left-8">
              <BAvatar person={leo} className="h-12 w-12" />
              <div className="leading-tight">
                <p className="text-[16px] font-extrabold">{leo.firstName}, 8</p>
                <p className="text-[14px] font-semibold text-b-accent-deep">Child profile</p>
              </div>
            </div>
          </div>
          <div>
            <BLabel>{landing.children.kicker}</BLabel>
            <h2 className="mt-3 text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.5rem]">
              {landing.children.title}
            </h2>
            <p className="mt-5 text-[19px] text-b-muted">{landing.children.text}</p>
          </div>
        </section>

        {/* For your grandparents */}
        <section className="mx-auto mt-20 grid max-w-6xl items-center gap-10 px-5 sm:mt-28 lg:grid-cols-2 lg:gap-16">
          <div className="lg:order-2">
            <div className="relative pb-8">
              <div className="aspect-[4/3] overflow-hidden rounded-[2.25rem] shadow-b-card">
                <Photo
                  id={landing.grandparents.photo}
                  sizes="(min-width: 1024px) 540px, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute bottom-0 right-4 max-w-[16rem] rounded-2xl bg-b-card p-4 shadow-b-float sm:right-8">
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-b-accent">
                  {home.storyPrompt.kicker}
                </p>
                <p className="mt-1 text-[17px] font-extrabold leading-snug">{home.storyPrompt.question}</p>
              </div>
            </div>
          </div>
          <div>
            <BLabel>{landing.grandparents.kicker}</BLabel>
            <h2 className="mt-3 text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.5rem]">
              {landing.grandparents.title}
            </h2>
            <p className="mt-5 text-[19px] text-b-muted">{landing.grandparents.text}</p>
            <blockquote className="mt-6 rounded-2xl bg-b-card p-5 shadow-b-card">
              <p className="text-[19px] font-semibold leading-snug">&ldquo;{landing.grandparents.quote}&rdquo;</p>
              <footer className="mt-2 text-[15px] font-semibold text-b-muted">{landing.grandparents.quoteBy}</footer>
            </blockquote>
          </div>
        </section>

        {/* Final call to action */}
        <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-28">
          <div className="rounded-[2.25rem] bg-b-accent px-6 py-14 text-center text-white sm:px-10 sm:py-20">
            <h2 className="mx-auto max-w-2xl text-[2.2rem] font-extrabold leading-[1.1] tracking-tight sm:text-[3.2rem]">
              {landing.closing.title}
            </h2>
            <p className="mt-4 text-[20px] text-white/85">{landing.closing.text}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <BButton href={homeHref} variant="white">
                {landing.cta.start}
              </BButton>
              <Link
                href={homeHref}
                className="inline-flex min-h-[54px] items-center justify-center rounded-full border-2 border-white/50 px-7 text-[17px] font-bold text-white hover:bg-white/10"
              >
                {landing.cta.login}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto mt-16 flex max-w-6xl flex-col items-center gap-2 px-5 pb-12 text-center sm:flex-row sm:justify-between sm:text-left">
        <BWordmark className="text-[20px]" />
        <p className="text-[15px] text-b-muted">{landing.footer}</p>
      </footer>
    </>
  );
}
