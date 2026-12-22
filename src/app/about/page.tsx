import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ButtonLink } from "@/components/ui";
import { platform } from "@/config/platform";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "About us",
  description: `How ${platform.name} started, why we made it, and how it works.`,
};

const steps = [
  {
    title: "Start a family space",
    photo: "dinner",
    text: "Give it your family’s name and invite the people you share your memories with. Nobody else can come in.",
  },
  {
    title: "Add what you remember",
    photo: "v-wedding-dance",
    text: "A photo, a video or a few lines of a story. Each one takes its place in the year it happened.",
  },
  {
    title: "Give everyone a page",
    photo: "v-two-boys",
    text: "Parents, grandparents, the children, and the ones who are no longer here. Anyone can add to it.",
  },
  {
    title: "Leave something for later",
    photo: "letter-writing",
    text: "Write a letter that opens on a birthday, a wedding day, or after you are gone.",
  },
];

const promises = [
  {
    title: "Your family stays yours",
    text: "Only the people you invite can come in. We never show or sell what you keep.",
  },
  { title: "Easy at any age", text: "If a grandparent can’t use it, we haven’t finished it." },
  { title: "Made to last", text: "We build it for the people who will read it after us." },
];

/**
 * Who we are, told the way a family would tell it: how it started, why we made it, how it works and what we promise.
 * One column to read from top to bottom, like a letter, so it feels nothing like the landing page.
 */
export default function AboutPage() {
  return (
    <>
      <SiteHeader tone="light" current="/about" />
      <main className="bg-ivory pb-24 sm:pb-32">
        <header className="mx-auto w-[min(60rem,100%-2.5rem)] pt-10 sm:pt-16">
          <h1 className="text-[clamp(2.5rem,7vw,4.75rem)] leading-none font-light tracking-tight text-forest">
            About us
          </h1>
          <p className="mt-6 font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-snug max-sm:mt-4 max-sm:text-[1.3125rem] text-pretty text-ink italic">
            {platform.name} began with a box of photographs, and one afternoon with the person who still knew every
            face.
          </p>
        </header>

        <Photo
          src="photos-chest"
          width={1280}
          height={853}
          alt="An old wooden box full of family photographs"
          caption="The box that started it, as we found it."
          first
        />

        <article className="mx-auto grid w-[min(60rem,100%-2.5rem)] gap-14 text-lg leading-relaxed text-ink-soft max-sm:gap-12 max-sm:text-[1.0625rem] sm:gap-16">
          <Part title="How it started">
            <p>
              For thirty years the box sat on top of a wardrobe. Weddings, babies, a man in his best suit, two children
              on a new sofa. On the back of the photographs, almost nothing was written.
            </p>
            <p>
              One Sunday we took it to the one person who still knew the faces. She talked for the whole afternoon: who
              married whom, who moved away, who sang at every wedding. By the evening, strangers had become our family.
            </p>
            <p>
              On the way home we realised how close we had come to losing all of it. Not the photographs, but the
              stories behind them.
            </p>
          </Part>

          <Part title="Why we made it">
            <p>
              Today a family’s memories are everywhere and nowhere: in phones, in group chats, in boxes in the attic, in
              the heads of the people who were there. Social networks are public and loud, and nothing there is made to
              last.
            </p>
            <p>
              We wanted one quiet, private place where a whole family can keep its photographs, its stories and its
              people together, easy enough for a grandmother to use, and made for the grandchildren who will read it one
              day.
            </p>
          </Part>

          <figure className="grid gap-3">
            <Image
              src="/photos/v-woman-children.jpg"
              alt="A grandmother in her armchair with two small boys on her lap"
              width={1280}
              height={880}
              sizes="(min-width: 1024px) 60rem, 100vw"
              className="w-full rounded-sm object-cover sepia-[.25]"
            />
            <figcaption className="font-hand text-xl text-walnut max-sm:text-lg">
              Grandma’s chair. Everyone wanted a turn.
            </figcaption>
          </figure>

          <Part title="How it works">
            {/* Four steps told like a photo album: a picture beside each, turning from side to side. */}
            <ol className="grid gap-12 sm:gap-16">
              {steps.map((step, index) => (
                <li key={step.title} className="grid items-center gap-5 sm:grid-cols-2 sm:gap-12">
                  <div
                    className={cn(
                      "relative aspect-[4/3] overflow-hidden rounded-sm bg-linen",
                      index % 2 === 1 && "sm:order-last",
                    )}
                  >
                    <Image
                      src={`/photos/${step.photo}.jpg`}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 28rem, (min-width: 640px) 45vw, 100vw"
                      className="object-cover sepia-[.2]"
                    />
                  </div>
                  {/* On a phone the number sits on the title's own line. */}
                  <div className="grid gap-2 max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:items-baseline max-sm:gap-x-3 max-sm:gap-y-1">
                    <span
                      aria-hidden="true"
                      className="font-display text-5xl leading-none font-light text-gold lining-nums max-sm:text-[1.5rem] max-sm:font-normal max-sm:text-walnut"
                    >
                      {index + 1}
                      <span className="sm:hidden">.</span>
                    </span>
                    <h3 className="mt-2 text-2xl leading-snug text-ink max-sm:mt-0 max-sm:text-[1.5rem]">
                      {step.title}
                    </h3>
                    <p className="max-sm:col-span-2">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Part>

          <Part title="What we promise">
            {/* Our promise is a letter to every family, signed by the people who make it. */}
            <div className="paper-grain grid gap-6 rounded-sm bg-paper p-7 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_18px_40px_-24px_rgb(28_36_32/0.45)] ring-1 ring-line sm:p-12">
              <p className="font-display text-[1.75rem] text-ink italic max-sm:text-[1.5rem]">Dear family,</p>
              <ul className="grid gap-5">
                {promises.map((promise) => (
                  <li key={promise.title}>
                    <strong className="font-display text-2xl font-normal text-forest max-sm:text-[1.375rem]">
                      {promise.title}.
                    </strong>{" "}
                    {promise.text}
                  </li>
                ))}
              </ul>
              <p className="font-hand text-3xl text-walnut max-sm:text-[1.625rem]">All of us at {platform.name}</p>
            </div>
          </Part>

          <footer className="grid justify-items-start gap-6 border-t border-line pt-10">
            <p>
              Every family has someone who still remembers. We hope {platform.name} helps you ask them, while you can.
            </p>
            <ButtonLink href="/signup" className="max-sm:w-full">
              Start your family tree
            </ButtonLink>
          </footer>
        </article>
      </main>
      <SiteFooter tone="light" />
    </>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  const id = title.toLowerCase().replace(/\W+/g, "-");
  return (
    <section aria-labelledby={id} className="grid gap-5">
      <h2 id={id} className="text-[clamp(1.875rem,4vw,2.5rem)] leading-tight font-light text-forest">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** A photograph a little wider than the words, with a line under it. */
function Photo({
  src,
  width,
  height,
  alt,
  caption,
  first,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  first?: boolean;
}) {
  return (
    <figure className="mx-auto my-12 grid w-[min(60rem,100%-2.5rem)] gap-3 sm:my-16">
      <Image
        src={`/photos/${src}.jpg`}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 1024px) 60rem, 100vw"
        preload={first}
        className="aspect-[16/9] w-full rounded-sm object-cover object-[50%_80%]"
      />
      <figcaption className="text-sm text-ink-soft">{caption}</figcaption>
    </figure>
  );
}
