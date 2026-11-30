import type { Metadata } from "next";
import Link from "next/link";
import { HeartButton } from "@/components/HeartButton";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { privacyLevels } from "@/data/family";
import type { Memory } from "@/data/family";
import { formatDate, getMemory, getPerson, memoryStaticParams, neighbours } from "@/lib/memories";
import { CButton, CFace, CLabel, CPrivacyTag, CShell } from "../../_components/ui";

export const metadata: Metadata = { title: "Memory" };

// The whole page depends on which memory is in the URL, so there is no shared shell to
// show first. Every memory page is still prerendered through generateStaticParams.
export const instant = false;

export function generateStaticParams() {
  return memoryStaticParams();
}

export default async function MemoryC({ params }: PageProps<"/concepts/c/memory/[[...id]]">) {
  const { id } = await params;
  const memory = getMemory(id?.[0]);
  const author = getPerson(memory.authorId);
  const { earlier, later } = neighbours(memory);
  const opening = memory.story.slice(0, 2);
  const rest = memory.story.slice(2);

  return (
    <CShell active="memory">
      <article>
        {/* The photograph first, as large as the screen */}
        <header className="relative flex min-h-[86svh] items-end">
          <Photo id={memory.cover} sizes="100vw" eager className="absolute inset-0 h-full w-full object-cover" />
          <div className="c-scrim-deep absolute inset-0" aria-hidden />
          <div className="relative z-10 w-full px-5 pb-10 pt-40 sm:px-10 sm:pb-14">
            <CLabel className="text-c-ink/85">
              {formatDate(memory.date)} &middot; {memory.place}
            </CLabel>
            <h1 className="mt-3 max-w-5xl text-[2.7rem] font-light leading-[1.04] tracking-tight sm:text-[5rem]">
              {memory.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="flex items-center gap-3 text-[18px]">
                <CFace person={author} className="h-10 w-10" />
                Told by {author.fullName}
              </span>
              <CPrivacyTag level={memory.privacy} />
            </div>
          </div>
        </header>

        {/* Story, with the other photographs running edge to edge */}
        <Story paragraphs={opening} />
        {memory.photos.length > 0 ? (
          <div className="mt-14 grid gap-1 sm:grid-cols-2">
            {memory.photos.map((photo) => (
              <div key={photo} className="relative aspect-[4/5] overflow-hidden bg-c-raise sm:aspect-[4/5]">
                <Photo id={photo} sizes="(min-width: 640px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover" />
              </div>
            ))}
          </div>
        ) : null}
        {rest.length > 0 ? <Story paragraphs={rest} /> : null}

        {/* When, where, who can see it */}
        <dl className="mx-auto mt-16 grid max-w-6xl border-y border-c-line px-5 sm:mt-20 sm:grid-cols-3 sm:px-10">
          <div className="border-b border-c-line py-6 sm:border-b-0 sm:border-r sm:pr-8">
            <dt className="c-label text-c-muted">When</dt>
            <dd className="mt-2 text-[22px] font-light">{formatDate(memory.date)}</dd>
          </div>
          <div className="border-b border-c-line py-6 sm:border-b-0 sm:border-r sm:px-8">
            <dt className="c-label text-c-muted">Where</dt>
            <dd className="mt-2 text-[22px] font-light leading-snug">{memory.place}</dd>
          </div>
          <div className="py-6 sm:pl-8">
            <dt className="c-label text-c-muted">Who can see this</dt>
            <dd className="mt-2">
              <span className="text-[22px] font-light text-c-accent">{privacyLevels[memory.privacy].label}</span>
              <span className="mt-1 block text-[16px] leading-snug text-c-muted">
                {memory.revealNote ?? privacyLevels[memory.privacy].description}
              </span>
            </dd>
          </div>
        </dl>

        {/* People */}
        <section className="mx-auto mt-14 max-w-6xl px-5 sm:px-10">
          <CLabel>In this memory</CLabel>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-5">
            {memory.peopleIds.map((personId) => {
              const person = getPerson(personId);
              return (
                <li key={person.id}>
                  <Link href={conceptHref("c", "tree")} className="group flex w-[84px] flex-col items-center gap-2 text-center">
                    <CFace person={person} className="h-[72px] w-[72px] ring-1 ring-c-line group-hover:ring-c-accent" />
                    <span className="text-[17px] group-hover:text-c-accent">{person.firstName}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Hearts and comments */}
        <section className="mx-auto mt-16 max-w-[42rem] px-5">
          <HeartButton
            count={memory.hearts}
            className="inline-flex min-h-[56px] items-center gap-3 rounded-full border border-c-ink/50 px-7 text-[18px] font-medium transition-colors hover:border-c-ink"
            activeClassName="border-c-accent text-c-accent"
          />

          <h2 className="mt-12 text-[1.75rem] font-light">
            From the family{" "}
            {memory.comments.length > 0 ? <span className="text-c-muted">({memory.comments.length})</span> : null}
          </h2>
          {memory.comments.length === 0 ? (
            <p className="mt-3 text-c-muted">Nobody has written anything here yet. Yours can be the first.</p>
          ) : (
            <ul className="mt-3">
              {memory.comments.map((comment) => {
                const person = getPerson(comment.authorId);
                return (
                  <li key={comment.text} className="flex gap-4 border-b border-c-line py-6">
                    <CFace person={person} className="h-12 w-12" />
                    <div>
                      <p className="text-[16px] text-c-muted">
                        <span className="font-medium text-c-ink">{person.firstName}</span> &middot; {comment.when}
                      </p>
                      <p className="mt-1 text-[19px] leading-relaxed">{comment.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-8">
            <label htmlFor="c-comment" className="c-label text-c-muted">
              Add a few words
            </label>
            <textarea
              id="c-comment"
              rows={2}
              placeholder="What do you remember?"
              className="mt-3 block w-full rounded-[1rem] border border-c-line bg-c-raise px-5 py-4 text-[19px] placeholder:text-c-muted focus:border-c-accent focus:outline-none"
            />
            <CButton variant="ghost" className="mt-4 w-full sm:w-auto">
              Send
            </CButton>
          </div>
        </section>
      </article>

      {/* Earlier and later, as photographs */}
      <nav aria-label="More memories" className="mt-20 grid gap-1 sm:grid-cols-2">
        {earlier ? <Neighbour memory={earlier} label="Earlier" /> : <span className="hidden sm:block" />}
        {later ? <Neighbour memory={later} label="Later" /> : null}
      </nav>
    </CShell>
  );
}

function Story({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="mx-auto mt-14 max-w-[42rem] space-y-6 px-5 text-[20px] leading-[1.8] text-c-ink/95 sm:mt-20 sm:text-[22px]">
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="whitespace-pre-line">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

function Neighbour({ memory, label }: { memory: Memory; label: string }) {
  return (
    <Link
      href={conceptHref("c", "memory", memory.id)}
      className="group relative block aspect-[16/10] overflow-hidden bg-c-raise sm:aspect-[16/9]"
    >
      <Photo
        id={memory.cover}
        sizes="(min-width: 640px) 50vw, 100vw"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <span className="c-scrim-deep absolute inset-0" aria-hidden />
      <span className="absolute inset-x-0 bottom-0 block p-5 sm:p-8">
        <span className="c-label block text-c-accent">
          {label} &middot; {formatDate(memory.date)}
        </span>
        <span className="mt-1.5 block text-[1.5rem] font-light leading-tight sm:text-[2rem]">{memory.title}</span>
      </span>
    </Link>
  );
}
