import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Send } from "lucide-react";
import Link from "next/link";
import { HeartButton } from "@/components/HeartButton";
import { Photo } from "@/components/Photo";
import { conceptHref } from "@/config/concepts";
import { privacyLevels } from "@/data/family";
import { currentUser, formatDate, getMemory, getPerson, memoryStaticParams, neighbours } from "@/lib/memories";
import { BAvatar, BPrivacyChip, BShell } from "../../_components/ui";

export const metadata: Metadata = { title: "Memory" };

// The whole page depends on which memory is in the URL, so there is no shared shell to
// show first. Every memory page is still prerendered through generateStaticParams.
export const instant = false;

export function generateStaticParams() {
  return memoryStaticParams();
}

export default async function MemoryB({ params }: PageProps<"/concepts/b/memory/[[...id]]">) {
  const { id } = await params;
  const memory = getMemory(id?.[0]);
  const author = getPerson(memory.authorId);
  const { earlier, later } = neighbours(memory);

  return (
    <BShell active="memory">
      <Link
        href={conceptHref("b", "timeline")}
        className="-ml-3 inline-flex min-h-[48px] items-center gap-2 rounded-full px-4 text-[17px] font-bold text-b-accent-deep hover:bg-b-accent-soft"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden />
        Timeline
      </Link>

      <article className="mt-3 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0">
          {/* Photos */}
          <div className="aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-b-card sm:aspect-[3/2]">
            <Photo
              id={memory.cover}
              sizes="(min-width: 1024px) 680px, 100vw"
              eager
              className="h-full w-full object-cover"
            />
          </div>
          {memory.photos.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {memory.photos.map((photo) => (
                <div key={photo} className="aspect-[4/3] overflow-hidden rounded-[1.25rem] shadow-b-card">
                  <Photo id={photo} sizes="(min-width: 1024px) 340px, 50vw" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          ) : null}

          {/* Title and story */}
          <div className="mt-6 rounded-[1.75rem] bg-b-card p-6 shadow-b-card sm:p-10">
            <BPrivacyChip level={memory.privacy} />
            <h1 className="mt-4 text-[2rem] font-extrabold leading-[1.12] tracking-tight sm:text-[2.75rem]">
              {memory.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[17px] font-semibold text-b-muted">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-b-accent" aria-hidden />
                {formatDate(memory.date)}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-5 w-5 text-b-accent" aria-hidden />
                {memory.place}
              </span>
            </div>
            <div className="mt-7 space-y-5 text-[19px] leading-[1.75] sm:text-[20px]">
              {memory.story.map((paragraph) => (
                <p key={paragraph} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-3 border-t border-b-line pt-6">
              <BAvatar person={author} className="h-12 w-12" />
              <div className="leading-tight">
                <p className="text-[17px] font-extrabold">Told by {author.fullName}</p>
                <p className="text-[15px] text-b-muted">{memory.added}</p>
              </div>
            </div>
          </div>

          {/* Comments */}
          <section className="mt-6 rounded-[1.75rem] bg-b-card p-6 shadow-b-card sm:p-10">
            <h2 className="text-[1.5rem] font-extrabold tracking-tight">
              Comments <span className="text-b-muted">({memory.comments.length})</span>
            </h2>
            {memory.comments.length === 0 ? (
              <p className="mt-3 text-b-muted">Nobody has written anything yet. You can be the first.</p>
            ) : (
              <ul className="mt-5 space-y-5">
                {memory.comments.map((comment) => {
                  const person = getPerson(comment.authorId);
                  return (
                    <li key={comment.text} className="flex gap-3">
                      <BAvatar person={person} className="h-11 w-11" />
                      <div className="min-w-0 flex-1">
                        <div className="rounded-[1.25rem] rounded-tl-md bg-b-bg px-4 py-3">
                          <p className="text-[16px] font-extrabold">{person.firstName}</p>
                          <p className="text-[18px] leading-relaxed">{comment.text}</p>
                        </div>
                        <p className="mt-1 pl-2 text-[14px] text-b-muted">{comment.when}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-6 flex items-center gap-3">
              <BAvatar person={currentUser} className="hidden h-11 w-11 sm:inline-block" />
              <label htmlFor="b-comment" className="sr-only">
                Write a comment
              </label>
              <input
                id="b-comment"
                type="text"
                placeholder="Write a comment..."
                className="min-h-[54px] min-w-0 flex-1 rounded-full border-2 border-b-line bg-b-bg px-5 text-[18px] placeholder:text-b-muted focus:border-b-accent focus:outline-none"
              />
              <button
                type="button"
                aria-label="Send comment"
                className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-b-accent text-white hover:bg-b-accent-deep"
              >
                <Send className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </section>
        </div>

        {/* Details */}
        <aside className="space-y-5 lg:sticky lg:top-[calc(var(--proto-bar)+1.5rem)]">
          <div className="rounded-[1.75rem] bg-b-card p-6 shadow-b-card">
            <HeartButton
              count={memory.hearts}
              className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-full border-2 border-b-line text-[18px] font-bold transition-colors hover:border-b-accent"
              activeClassName="border-b-accent bg-b-accent-soft text-b-accent-deep"
            />

            <h2 className="mt-7 text-[15px] font-bold uppercase tracking-[0.08em] text-b-muted">In this memory</h2>
            <ul className="mt-3 space-y-1">
              {memory.peopleIds.map((personId) => {
                const person = getPerson(personId);
                return (
                  <li key={person.id}>
                    <Link
                      href={conceptHref("b", "tree")}
                      className="-mx-2 flex min-h-[56px] items-center gap-3 rounded-2xl px-2 hover:bg-b-bg"
                    >
                      <BAvatar person={person} className="h-11 w-11" />
                      <span className="leading-tight">
                        <span className="block text-[17px] font-bold">{person.fullName}</span>
                        <span className="block text-[14px] text-b-muted">{person.role}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-[1.75rem] bg-b-accent-soft p-6">
            <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-b-accent-deep">Who can see this</h2>
            <BPrivacyChip level={memory.privacy} className="mt-3 bg-white" />
            <p className="mt-3 text-[16px] leading-snug text-b-ink/85">
              {memory.revealNote ?? privacyLevels[memory.privacy].description}
            </p>
          </div>
        </aside>
      </article>

      {/* Earlier and later */}
      <nav aria-label="More memories" className="mt-8 grid gap-4 sm:grid-cols-2">
        {earlier ? (
          <Link
            href={conceptHref("b", "memory", earlier.id)}
            className="flex items-center gap-4 rounded-[1.75rem] bg-b-card p-4 shadow-b-card hover:bg-b-accent-soft"
          >
            <ArrowLeft className="h-6 w-6 shrink-0 text-b-accent" aria-hidden />
            <span className="min-w-0 leading-tight">
              <span className="block text-[14px] font-semibold text-b-muted">Earlier &middot; {formatDate(earlier.date)}</span>
              <span className="block text-[18px] font-extrabold">{earlier.title}</span>
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {later ? (
          <Link
            href={conceptHref("b", "memory", later.id)}
            className="flex items-center justify-end gap-4 rounded-[1.75rem] bg-b-card p-4 text-right shadow-b-card hover:bg-b-accent-soft"
          >
            <span className="min-w-0 leading-tight">
              <span className="block text-[14px] font-semibold text-b-muted">Later &middot; {formatDate(later.date)}</span>
              <span className="block text-[18px] font-extrabold">{later.title}</span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0 text-b-accent" aria-hidden />
          </Link>
        ) : null}
      </nav>
    </BShell>
  );
}
