import type { Metadata } from "next";
import { CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";
import { HeartButton } from "@/components/HeartButton";
import { Photo } from "@/components/Photo";
import { PrivacyIcon } from "@/components/PrivacyIcon";
import { conceptHref } from "@/config/concepts";
import { privacyLevels } from "@/data/family";
import { formatDate, getMemory, getPerson, memoryStaticParams, neighbours } from "@/lib/memories";
import { DArch, DAvatar, DButton, DLabel, DPrivacyBadge, DShell } from "../../_components/ui";

export const metadata: Metadata = { title: "Memory" };

// The whole page depends on which memory is in the URL, so there is no shared shell to
// show first. Every memory page is still prerendered through generateStaticParams.
export const instant = false;

export function generateStaticParams() {
  return memoryStaticParams();
}

export default async function MemoryD({ params }: PageProps<"/concepts/d/memory/[[...id]]">) {
  const { id } = await params;
  const memory = getMemory(id?.[0]);
  const author = getPerson(memory.authorId);
  const { earlier, later } = neighbours(memory);
  const [lead, ...rest] = memory.story;
  const leadIsShort = lead.length < 80;

  return (
    <DShell active="memory">
      <article>
        {/* Like the cover of a book: title on green, photograph beside it */}
        <header className="grid bg-d-forest text-d-cream lg:min-h-[34rem] lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:order-2 lg:aspect-auto">
            <Photo
              id={memory.cover}
              sizes="(min-width: 1024px) 50vw, 100vw"
              eager
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:py-16 lg:pl-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] lg:pr-14">
            <Link
              href={conceptHref("d", "timeline")}
              className="-ml-2 inline-flex min-h-[44px] w-fit items-center gap-2 px-2 text-[16px] text-d-cream/80 hover:text-d-cream"
            >
              <span aria-hidden>&larr;</span> Back to the timeline
            </Link>
            <DLabel light className="mt-4">
              {formatDate(memory.date)}
            </DLabel>
            <h1 className="mt-4 font-d-display text-[2.9rem] font-medium leading-[1.02] tracking-tight sm:text-[4rem]">
              {memory.title}
            </h1>
            <p className="mt-4 text-[18px] text-d-cream/85">{memory.place}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <span className="inline-flex items-center gap-3 text-[17px]">
                <DAvatar person={author} className="h-11 w-11" />
                Told by {author.fullName}
              </span>
              <DPrivacyBadge level={memory.privacy} light />
            </div>
          </div>
        </header>

        {/* Story */}
        <div className="mx-auto max-w-[44rem] px-5 pt-14 sm:pt-20">
          <p
            className={`whitespace-pre-line font-d-display font-medium leading-[1.3] text-d-forest ${
              leadIsShort ? "text-[2rem] italic" : "text-[1.75rem] sm:text-[2rem]"
            }`}
          >
            {lead}
          </p>
          <span className="mt-8 block h-px w-16 bg-d-gold" aria-hidden />
          <div className="mt-8 space-y-6 text-[19px] leading-[1.8] sm:text-[20px]">
            {rest.map((paragraph) => (
              <p key={paragraph} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* More photographs */}
        {memory.photos.length > 0 ? (
          <div className="mx-auto mt-14 grid max-w-4xl gap-8 px-8 sm:grid-cols-2 sm:gap-12">
            {memory.photos.map((photo) => (
              <div key={photo} className="d-frame">
                <div className="aspect-[4/5] overflow-hidden rounded-[16px] bg-d-sand">
                  <Photo id={photo} sizes="(min-width: 640px) 400px, 100vw" className="h-full w-full object-cover" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* When, where, who can see it */}
        <dl className="mx-auto mt-16 grid max-w-5xl gap-4 px-5 sm:mt-20 sm:grid-cols-3">
          <div className="rounded-[16px] border border-d-line bg-d-ivory p-6">
            <dt className="d-caps flex items-center gap-2 text-[12px] text-d-gold-deep">
              <CalendarDays className="h-4 w-4" aria-hidden /> When
            </dt>
            <dd className="mt-2 font-d-display text-[1.6rem] font-semibold leading-tight text-d-forest">
              {formatDate(memory.date)}
            </dd>
          </div>
          <div className="rounded-[16px] border border-d-line bg-d-ivory p-6">
            <dt className="d-caps flex items-center gap-2 text-[12px] text-d-gold-deep">
              <MapPin className="h-4 w-4" aria-hidden /> Where
            </dt>
            <dd className="mt-2 font-d-display text-[1.6rem] font-semibold leading-tight text-d-forest">
              {memory.place}
            </dd>
          </div>
          <div className="rounded-[16px] border border-d-line bg-d-ivory p-6">
            <dt className="d-caps flex items-center gap-2 text-[12px] text-d-gold-deep">
              <PrivacyIcon level={memory.privacy} className="h-4 w-4" /> Who can see this
            </dt>
            <dd className="mt-2">
              <span className="font-d-display text-[1.6rem] font-semibold leading-tight text-d-forest">
                {privacyLevels[memory.privacy].label}
              </span>
              <span className="mt-1 block text-[15px] leading-snug text-d-soft">
                {memory.revealNote ?? privacyLevels[memory.privacy].description}
              </span>
            </dd>
          </div>
        </dl>

        {/* People */}
        <section className="mx-auto mt-14 max-w-5xl px-5 text-center">
          <DLabel center>In this memory</DLabel>
          <ul className="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-6">
            {memory.peopleIds.map((personId) => {
              const person = getPerson(personId);
              return (
                <li key={person.id}>
                  <Link href={conceptHref("d", "tree")} className="group block w-[96px]">
                    <DArch
                      id={person.photo}
                      sizes="96px"
                      muted={Boolean(person.died)}
                      className="mx-auto aspect-[3/4] w-[84px]"
                    />
                    <span className="mt-2 block font-d-display text-[1.35rem] font-semibold leading-tight text-d-forest group-hover:underline group-hover:decoration-d-gold">
                      {person.firstName}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Hearts and comments */}
        <section className="mt-16 bg-d-sand sm:mt-20">
          <div className="mx-auto max-w-[44rem] px-5 py-14 sm:py-16">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-d-display text-[2.2rem] font-semibold leading-tight text-d-forest">
                Words from the family
                {memory.comments.length > 0 ? (
                  <span className="text-d-gold-deep"> ({memory.comments.length})</span>
                ) : null}
              </h2>
              <HeartButton
                count={memory.hearts}
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-[10px] border border-d-forest/45 bg-d-ivory px-5 text-[17px] font-semibold text-d-forest transition-colors hover:border-d-forest"
                activeClassName="border-d-clay text-d-clay"
              />
            </div>

            {memory.comments.length === 0 ? (
              <p className="mt-5 text-d-soft">Nobody has written anything here yet. Yours can be the first.</p>
            ) : (
              <ul className="mt-6 space-y-4">
                {memory.comments.map((comment) => {
                  const person = getPerson(comment.authorId);
                  return (
                    <li key={comment.text} className="flex gap-4 rounded-[16px] border-l-2 border-d-gold bg-d-ivory p-5">
                      <DAvatar person={person} className="h-12 w-12" />
                      <div>
                        <p className="text-[19px] leading-relaxed">{comment.text}</p>
                        <p className="mt-1.5 text-[15px] text-d-soft">
                          <span className="font-semibold text-d-forest">{person.firstName}</span> &middot; {comment.when}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-8">
              <label htmlFor="d-comment" className="font-d-display text-[1.5rem] font-semibold text-d-forest">
                Add a few words of your own
              </label>
              <textarea
                id="d-comment"
                rows={3}
                placeholder="What do you remember about this day?"
                className="mt-3 block w-full rounded-[12px] border border-d-line bg-d-ivory px-4 py-3 text-[19px] placeholder:text-d-soft/80 focus:border-d-forest focus:outline-none"
              />
              <DButton className="mt-4 w-full sm:w-auto">Leave your words</DButton>
            </div>
          </div>
        </section>
      </article>

      {/* Earlier and later */}
      <nav aria-label="More memories" className="mx-auto mt-14 grid max-w-5xl gap-4 px-5 sm:grid-cols-2">
        {earlier ? (
          <Link
            href={conceptHref("d", "memory", earlier.id)}
            className="group rounded-[16px] border border-d-line bg-d-ivory p-6"
          >
            <span className="d-caps block text-[12px] text-d-gold-deep">&larr; Earlier &middot; {formatDate(earlier.date)}</span>
            <span className="mt-2 block font-d-display text-[1.6rem] font-semibold leading-tight text-d-forest group-hover:underline group-hover:decoration-d-gold">
              {earlier.title}
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {later ? (
          <Link
            href={conceptHref("d", "memory", later.id)}
            className="group rounded-[16px] border border-d-line bg-d-ivory p-6 sm:text-right"
          >
            <span className="d-caps block text-[12px] text-d-gold-deep">Later &middot; {formatDate(later.date)} &rarr;</span>
            <span className="mt-2 block font-d-display text-[1.6rem] font-semibold leading-tight text-d-forest group-hover:underline group-hover:decoration-d-gold">
              {later.title}
            </span>
          </Link>
        ) : null}
      </nav>
    </DShell>
  );
}
