import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui";
import { platform } from "@/config/platform";

const keeps = [
  { href: "#tree", photo: "v-two-boys", title: "Your family tree", text: "Everyone you come from, in one place.", old: true },
  { href: "#timeline", photo: "album", title: "Photos and videos", text: "Each one kept in the year it happened." },
  { href: "#grandparents", photo: "dad-baby", title: "Their stories", text: "Told by the people who were there." },
  { href: "#letters", photo: "letter-flowers", title: "Letters for later", text: "Sealed until the day you choose." },
];

/** For someone who has never heard of it: what this is, and what can be kept here. */
export function WhatItIs() {
  return (
    <section aria-labelledby="what-title" className="bg-linen pt-10 pb-16 sm:pt-14 sm:pb-24">
      <div className="wrap grid gap-14 sm:gap-20">
        <div className="sec-head">
          <h2 id="what-title">
            A home for your <em>family’s memories.</em>
          </h2>
          <p>
            {platform.name} is a private place where a family keeps its photos, videos and stories, so the children who come
            next will know where they come from.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
          {keeps.map((keep) => (
            <li key={keep.title}>
              <Link href={keep.href} className="group grid justify-items-center gap-5 text-center">
                <span className="block w-full max-w-64 rounded-[1.625rem] border border-gold p-2">
                  <Image
                    src={`/photos/${keep.photo}.jpg`}
                    alt=""
                    width={520}
                    height={650}
                    className={`aspect-4/5 w-full rounded-xl object-cover ${keep.old ? "sepia-[.35]" : ""}`}
                  />
                </span>
                <span className="grid gap-1.5">
                  <span className="font-display text-xl text-ink decoration-gold underline-offset-4 group-hover:underline">
                    {keep.title}
                  </span>
                  <span className="text-balance text-ink-soft">{keep.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The stories of the eldest, while they can still tell them. */
export function Grandparents() {
  return (
    <section id="grandparents" aria-labelledby="grandparents-title" className="scroll-mt-6 bg-ivory pt-10 pb-20 sm:pt-14 sm:pb-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <Image
          src="/photos/dad-boy.jpg"
          alt="A grandfather holding his grandson under a tree in blossom"
          width={1280}
          height={853}
          sizes="(min-width: 1024px) 680px, 100vw"
          className="aspect-5/4 w-full rounded-lg object-cover"
        />
        <div className="grid gap-6">
          <h2 id="grandparents-title">
            Ask them <em>while you can.</em>
          </h2>
          <p className="max-w-[30em] text-base text-ink-soft">
            Grandparents carry stories that were never written down. Save them now, while they are still here to tell them.
          </p>
          <p className="max-w-[30em] text-base text-ink-soft">
            They don’t have to use a computer. Anyone in the family can build their page for them, with their photos, their
            stories and the life they lived.
          </p>
          <figure className="mt-2 border-l-2 border-gold pl-6">
            <blockquote className="max-w-[24em] font-display text-xl text-walnut italic">
              “There was one television in our street. Fourteen of us sat on the Hendersons’ floor to watch the moon landing.”
            </blockquote>
            <figcaption className="mt-3 text-ink-soft">Grandpa Thomas, about the summer of 1969</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

const steps = [
  { title: "Open your family space", text: "Give it your family’s name. It only takes a few minutes." },
  { title: "Invite the people you love", text: "They get a link from you. Nobody else can come in." },
  { title: "Add the first memory", text: "One old photograph is enough to begin." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="bg-ivory pt-10 pb-20 sm:pt-14 sm:pb-28">
      <div className="wrap grid gap-14 sm:gap-20">
        <div className="sec-head">
          <h2 id="how-title">
            Three steps <em>to begin.</em>
          </h2>
        </div>
        <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
          {steps.map((step, i) => (
            <li key={step.title} className="grid content-start justify-items-center gap-4 text-center">
              <span
                aria-hidden="true"
                className="grid size-24 place-items-center rounded-full border border-gold font-display text-4xl font-light text-walnut lining-nums outline outline-offset-6 outline-gold/40"
              >
                {i + 1}
              </span>
              <h3 className="mt-4 text-2xl text-ink">{step.title}</h3>
              <p className="max-w-[19em] text-base text-balance text-ink-soft">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const promises = [
  { title: "By invitation only", text: "Nobody can join your family unless you ask them to." },
  { title: "Nothing leaves the family", text: "What you add cannot be seen by anyone outside." },
  { title: "You choose who sees what", text: "Every memory has its own privacy level." },
];

export function PrivateAndSafe() {
  return (
    <section id="private" aria-labelledby="private-title" className="scroll-mt-6 bg-sage-light pt-8 pb-20 sm:pb-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div className="grid gap-9">
          <h2 id="private-title">
            Only for <em>your family.</em>
          </h2>
          <dl className="grid gap-7">
            {promises.map((promise) => (
              <div key={promise.title} className="grid gap-1.5 border-l-2 border-gold pl-6">
                <dt className="font-display text-xl text-ink">{promise.title}</dt>
                <dd className="text-base text-balance text-ink-soft">{promise.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Image
          src="/photos/mother-child-lake.jpg"
          alt="A mother holding her child close by the water"
          width={1280}
          height={853}
          sizes="(min-width: 1024px) 680px, 100vw"
          className="aspect-5/4 w-full rounded-lg object-cover"
        />
      </div>
    </section>
  );
}

export function FinalCall() {
  return (
    <section className="close" aria-labelledby="close-title">
      <div className="wrap">
        <h2 id="close-title">
          Someone will be glad <em>you started.</em>
        </h2>
        <p>Add one name and one old photograph. The family can join you from there.</p>
        <ButtonLink variant="gold" href="/signup">
          Start your family space
        </ButtonLink>
      </div>
    </section>
  );
}
