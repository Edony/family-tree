import type { Metadata } from "next";
import Link from "next/link";
import { HeartButton } from "@/components/HeartButton";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { privacyLevels } from "@/data/family";
import { formatDate, getMemory, getPerson, memoryStaticParams, neighbours } from "@/lib/memories";
import { AButton, AKicker, AOrnament, APrint, APrivacyBadge, AShell } from "../../_components/ui";

export const metadata: Metadata = { title: "Memory" };

// The whole page depends on which memory is in the URL, so there is no shared shell to
// show first. Every memory page is still prerendered through generateStaticParams.
export const instant = false;

export function generateStaticParams() {
  return memoryStaticParams();
}

export default async function MemoryA({ params }: PageProps<"/concepts/a/memory/[[...id]]">) {
  const { id } = await params;
  const memory = getMemory(id?.[0]);
  const author = getPerson(memory.authorId);
  const { earlier, later } = neighbours(memory);
  const useDropcap = memory.story[0].length > 80;

  return (
    <AShell active="memory">
      <article>
        {/* Title */}
        <header className="mx-auto max-w-3xl px-5 pt-10 text-center sm:pt-14">
          <AKicker>{formatDate(memory.date)}</AKicker>
          <h1 className="mt-4 font-a-display text-[2.6rem] leading-[1.06] tracking-tight sm:text-[4rem]">
            {memory.title}
          </h1>
          <p className="mt-4 text-[20px] italic text-a-soft">
            {memory.place} &middot; told by {author.fullName}
          </p>
          <APrivacyBadge level={memory.privacy} className="mt-5" />
        </header>

        {/* Lead photograph */}
        <APrint
          id={memory.cover}
          ratio="aspect-[4/3] sm:aspect-[3/2]"
          sizes="(min-width: 1024px) 980px, 100vw"
          eager
          className="mx-auto mt-10 max-w-5xl px-5 sm:mt-14"
        />

        {/* Story */}
        <div className="mx-auto mt-12 max-w-[41rem] px-5 text-[20px] leading-[1.8] sm:mt-16 sm:text-[21px]">
          {memory.story.map((paragraph, index) => (
            <div key={paragraph} className="mt-6 first:mt-0">
              <p className={`whitespace-pre-line ${index === 0 && useDropcap ? "a-dropcap" : ""}`}>
                {paragraph}
              </p>
              {index === 1 && memory.photos.length > 0 ? (
                <div className="my-12 grid gap-6 sm:-mx-24 sm:grid-cols-2 sm:gap-8">
                  {memory.photos.map((photo, photoIndex) => (
                    <APrint
                      key={photo}
                      id={photo}
                      ratio="aspect-[4/5]"
                      sizes="(min-width: 640px) 420px, 100vw"
                      className={photoIndex % 2 === 0 ? "sm:-rotate-1" : "sm:mt-10 sm:rotate-1"}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* When, where, who can see it */}
        <dl className="mx-auto mt-16 grid max-w-5xl border-y border-a-rule px-5 text-center sm:grid-cols-3">
          <div className="border-b border-a-rule px-4 py-6 sm:border-b-0 sm:border-r">
            <dt>
              <AKicker>When</AKicker>
            </dt>
            <dd className="mt-2 font-a-display text-[22px]">{formatDate(memory.date)}</dd>
          </div>
          <div className="border-b border-a-rule px-4 py-6 sm:border-b-0 sm:border-r">
            <dt>
              <AKicker>Where</AKicker>
            </dt>
            <dd className="mt-2 font-a-display text-[22px] leading-snug">{memory.place}</dd>
          </div>
          <div className="px-4 py-6">
            <dt>
              <AKicker>Who can see this</AKicker>
            </dt>
            <dd className="mt-2">
              <span className="font-a-display text-[22px]">{privacyLevels[memory.privacy].label}</span>
              <span className="mt-1 block text-[16px] italic leading-snug text-a-soft">
                {memory.revealNote ?? privacyLevels[memory.privacy].description}
              </span>
            </dd>
          </div>
        </dl>

        {/* People */}
        <section className="mx-auto mt-14 max-w-3xl px-5 text-center">
          <AKicker>In this memory</AKicker>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-6">
            {memory.peopleIds.map((personId) => {
              const person = getPerson(personId);
              return (
                <li key={person.id}>
                  <Link href={conceptHref("a", "tree")} className="group block w-[104px]">
                    <div className={`a-oval mx-auto h-[116px] w-[92px] ${person.died ? "a-remembered" : ""}`}>
                      <div>
                        <Photo id={person.photo} sizes="92px" className="h-full w-full object-cover" />
                      </div>
                    </div>
                    <span className="mt-2 block font-a-display text-[19px] group-hover:text-a-accent">
                      {person.firstName}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Hearts and comments */}
        <section className="mx-auto mt-16 max-w-[41rem] px-5">
          <AOrnament />
          <div className="mt-10 text-center">
            <HeartButton
              count={memory.hearts}
              className="inline-flex min-h-[56px] items-center gap-3 border border-a-ink px-7 font-a-display text-[20px] transition-colors hover:bg-a-page"
              activeClassName="border-a-accent text-a-accent"
            />
          </div>

          <h2 className="mt-12 font-a-display text-[1.9rem] leading-tight">
            Words from the family
            {memory.comments.length > 0 ? <span className="text-a-soft"> ({memory.comments.length})</span> : null}
          </h2>

          {memory.comments.length === 0 ? (
            <p className="mt-4 italic text-a-soft">Nobody has written anything here yet. Yours can be the first.</p>
          ) : (
            <ul className="mt-2">
              {memory.comments.map((comment) => {
                const person = getPerson(comment.authorId);
                return (
                  <li key={comment.text} className="border-b border-a-rule py-6">
                    <p className="text-[20px] leading-relaxed">{comment.text}</p>
                    <p className="a-caps mt-2 text-[13px] text-a-soft">
                      <span className="font-semibold text-a-ink">{person.firstName}</span> &middot; {comment.when}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-8">
            <label htmlFor="a-comment" className="font-a-display text-[20px]">
              Add a few words of your own
            </label>
            <textarea
              id="a-comment"
              rows={3}
              placeholder="What do you remember about this day?"
              className="mt-3 block w-full border border-a-ink/40 bg-a-page px-4 py-3 text-[19px] placeholder:text-a-soft/80 focus:border-a-ink focus:outline-none"
            />
            <AButton className="mt-4 w-full sm:w-auto">Leave your words</AButton>
          </div>
        </section>

        {/* Earlier and later */}
        <nav aria-label="More memories" className="mx-auto mt-20 grid max-w-5xl gap-px border-y border-a-rule px-5 sm:grid-cols-2">
          {earlier ? (
            <Link href={conceptHref("a", "memory", earlier.id)} className="group py-7 sm:pr-8">
              <AKicker>&larr; Earlier &middot; {formatDate(earlier.date)}</AKicker>
              <span className="mt-2 block font-a-display text-[1.6rem] leading-tight group-hover:text-a-accent">
                {earlier.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {later ? (
            <Link
              href={conceptHref("a", "memory", later.id)}
              className="group border-t border-a-rule py-7 sm:border-l sm:border-t-0 sm:pl-8 sm:text-right"
            >
              <AKicker>Later &middot; {formatDate(later.date)} &rarr;</AKicker>
              <span className="mt-2 block font-a-display text-[1.6rem] leading-tight group-hover:text-a-accent">
                {later.title}
              </span>
            </Link>
          ) : null}
        </nav>
      </article>
    </AShell>
  );
}
