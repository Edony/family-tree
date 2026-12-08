import type { Metadata } from "next";
import Image from "next/image";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { platform } from "@/config/platform";

export const metadata: Metadata = {
  title: "About us",
  description: `Who we are, how ${platform.name} started, and what we promise.`,
};

const promises = [
  { title: "Your family stays yours", text: "Only the people you invite can come in." },
  { title: "Easy at any age", text: "If a grandparent can’t use it, we haven’t finished it." },
  { title: "Made together", text: "Everyone remembers something different, so everyone can add to it." },
  { title: "Made to last", text: "We build it for the people who will read it after us." },
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader tone="light" current="/about" />
      <main>
        <div className="page-wrap grid gap-6 pt-6 pb-8 sm:pt-10 lg:flex lg:items-end lg:justify-between lg:gap-14 lg:pb-10">
          <h1 className="-ml-1 font-light tracking-tight text-forest text-[clamp(4.25rem,10.5vw,10.25rem)] leading-[0.82]">
            About us
          </h1>
          <p className="max-w-[13em] font-display text-xl text-ink-soft">
            We help families keep what they would hate to lose.
          </p>
        </div>
        <Image
          src="/photos/photos-chest.jpg"
          alt="An old wooden box full of family photographs"
          width={1280}
          height={853}
          sizes="100vw"
          preload
          className="h-[clamp(18.75rem,44vw,38.75rem)] w-full object-cover object-[50%_82%]"
        />

        <article className="relative mx-auto -mt-[clamp(3rem,5.6vw,5.25rem)] grid w-[min(47.5rem,100%-2.5rem)] gap-[1.4rem] bg-paper px-[clamp(1.6rem,5.6vw,5.5rem)] py-[clamp(2.25rem,5vw,4.75rem)] font-display text-[clamp(1.375rem,1.75vw,1.5625rem)] leading-normal text-ink shadow-lifted">
          <h2 className="text-3xl text-forest">It started with a box of photographs.</h2>
          <p>
            It sat on top of a wardrobe for thirty years. Weddings, babies, a man in uniform, a picnic by a lake. On the
            back, almost nothing was written.
          </p>
          <p>
            We took it to the one person who still knew the faces. She talked for a whole afternoon. By the evening,
            strangers had become our family.
          </p>
          <p>
            We kept thinking about all the other boxes, and everyone who could still explain them. So we made a place to
            keep the pictures and the stories together.
          </p>
          <p className="mt-2 font-hand text-2xl text-walnut">All of us at {platform.name}</p>
        </article>

        <section
          aria-labelledby="promise-title"
          className="page-wrap grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_0.82fr] lg:gap-24"
        >
          <div>
            <h2 id="promise-title" className="text-4xl font-light text-forest">
              What we promise
            </h2>
            <dl className="mt-10 grid gap-7">
              {promises.map((promise) => (
                <div key={promise.title} className="grid gap-1">
                  <dt className="font-display text-xl font-medium text-ink">{promise.title}</dt>
                  <dd className="max-w-[30em] text-balance text-ink-soft">{promise.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Image
            src="/photos/grandma-baby.jpg"
            alt="A grandmother with a newborn in her arms"
            width={853}
            height={1280}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-4/5 w-full object-cover object-top"
          />
        </section>
      </main>
      <SiteFooter tone="light" />
    </>
  );
}
