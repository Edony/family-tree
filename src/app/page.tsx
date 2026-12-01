import Link from "next/link";
import { brand } from "@/config/brand";
import { conceptHref, conceptPages, concepts } from "@/config/concepts";

/** The overview: every concept, a short description of each, and a way in. */
export default function OverviewPage() {
  return (
    <main className="min-h-screen bg-stone-100 font-sans text-stone-900">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
        <p className="text-[14px] font-semibold uppercase tracking-[0.14em] text-stone-500">
          {brand.name} &middot; design exploration
        </p>
        <h1 className="mt-3 max-w-3xl text-[2.25rem] font-semibold leading-[1.1] tracking-tight sm:text-[3.25rem]">
          Six directions for a private family home
        </h1>
        <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-stone-600">
          Concepts A to D show the same five pages with the same fictional family, so they can be compared side by
          side. Concept E is a new direction with a landing page and three pages inside: Home, Timeline and Family tree. Concept F, the newest, has the same: a landing page plus Home, Timeline and Family tree. Start on a landing page, then use the dark bar at the top to switch concept while staying on the
          same page.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {concepts.map((concept) => (
            <article
              key={concept.id}
              className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200"
            >
              {/* A small taste of the concept's colours */}
              <Link
                href={conceptHref(concept.id)}
                className="group flex aspect-[16/9] flex-col justify-between p-6"
                style={{ background: concept.preview.background, color: concept.preview.ink }}
              >
                <span className="text-[13px] font-semibold uppercase tracking-[0.14em] opacity-70">
                  Concept {concept.letter}
                </span>
                <span>
                  <span className="block text-[2.25rem] font-semibold leading-none tracking-tight">{concept.name}</span>
                  <span className="mt-2 block text-[17px]" style={{ color: concept.preview.accent }}>
                    {concept.summary}
                  </span>
                </span>
                <span className="flex gap-1.5">
                  {concept.swatches.map((colour) => (
                    <span
                      key={colour}
                      className="h-6 w-6 rounded-full ring-1 ring-black/10"
                      style={{ background: colour }}
                    />
                  ))}
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                {concept.note ? (
                  <p className="mb-3 w-fit rounded-full bg-amber-100 px-3 py-1 text-[13px] font-semibold text-amber-900">
                    {concept.note}
                  </p>
                ) : null}
                <p className="text-[17px] leading-relaxed text-stone-700">{concept.description}</p>
                <dl className="mt-5 space-y-2 text-[15px]">
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0 font-semibold text-stone-500">Type</dt>
                    <dd>{concept.typography}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0 font-semibold text-stone-500">Navigation</dt>
                    <dd>{concept.navigation}</dd>
                  </div>
                </dl>

                <Link
                  href={conceptHref(concept.id)}
                  className="mt-7 inline-flex min-h-[52px] items-center justify-center rounded-full bg-stone-900 px-6 text-[17px] font-semibold text-white hover:bg-stone-700"
                >
                  Open concept {concept.letter}
                </Link>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
                  {conceptPages(concept.id).map((page) => (
                    <li key={page.id}>
                      <Link
                        href={conceptHref(concept.id, page.id)}
                        className="inline-flex min-h-[40px] items-center text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-stone-900"
                      >
                        {page.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-10 max-w-2xl text-[15px] leading-relaxed text-stone-500">
          This is a design prototype. There is no sign up, no login and no backend: &ldquo;Start your family
          space&rdquo; and &ldquo;Log in&rdquo; both lead straight to the Home page of the same concept. The family,
          the stories and the photographs are placeholders.
        </p>
      </div>
    </main>
  );
}
