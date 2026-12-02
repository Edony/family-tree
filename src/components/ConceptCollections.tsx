import Link from "next/link";
import { conceptHref, concepts } from "@/config/concepts";

/** One card in a collection: a preview image, a short label and a name. */
export interface CollectionItem {
  key: string;
  label: string;
  name: string;
  href: string;
  image: string;
  /** Static HTML pages in /public are opened with a plain link, not the Next router. */
  external?: boolean;
}

/** Collection 1: the Next.js concepts A–F, plus G (static: Heartwood's pages with a Concept D style tree). */
export const collectionOne: CollectionItem[] = [
  ...concepts.map((concept) => ({
    key: concept.id,
    label: concept.letter,
    name: concept.name,
    href: conceptHref(concept.id),
    image: `/previews/concept-${concept.id}.jpg`,
  })),
  {
    key: "g",
    label: "G",
    name: "Heartwood · Heirloom tree",
    href: "/concepts-g/landing.html",
    image: "/previews/concept-g.jpg",
    external: true,
  },
];

/** Collection 2: three static concepts that live in /public/concepts-2. */
export const collectionTwo: CollectionItem[] = [
  { key: "heartwood", label: "1", name: "Heartwood", href: "/concepts-2/c1-heartwood/landing.html", image: "/concepts-2/assets/previews/c1-landing.jpg", external: true },
  { key: "keepsake", label: "2", name: "Keepsake", href: "/concepts-2/c2-keepsake/landing.html", image: "/concepts-2/assets/previews/c2-landing.jpg", external: true },
  { key: "quiet-archive", label: "3", name: "Quiet Archive", href: "/concepts-2/c3-quiet-archive/landing.html", image: "/concepts-2/assets/previews/c3-landing.jpg", external: true },
];

export const collections = [
  { number: 1, href: "/collection-1", items: collectionOne },
  { number: 2, href: "/collection-2", items: collectionTwo },
];

export const cardClass =
  "group flex flex-col overflow-hidden rounded-md border border-stone-300 bg-[#fbfaf7] transition duration-300 hover:-translate-y-1 hover:border-stone-900 hover:shadow-[0_22px_40px_-28px_rgba(0,0,0,.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-700 motion-reduce:transition-none motion-reduce:hover:translate-y-0";

/** The page shell shared by the overview and both collection pages. */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f1efea] text-stone-900">
      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-10 sm:py-20">{children}</div>
    </main>
  );
}

/** A grid of concept cards. */
export function ConceptGrid({ items }: { items: CollectionItem[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const inner = (
          <>
            <span className="block aspect-[4/5] overflow-hidden border-b border-stone-300">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={`${item.name} landing page`}
                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </span>
            <span className="flex items-baseline gap-3 px-5 pb-5 pt-4">
              <span className="font-serif text-[30px] leading-none text-stone-400">{item.label}</span>
              <span className="font-serif text-[28px] leading-none text-stone-900">{item.name}</span>
            </span>
          </>
        );
        return item.external ? (
          <a key={item.key} href={item.href} className={cardClass}>
            {inner}
          </a>
        ) : (
          <Link key={item.key} href={item.href} className={cardClass}>
            {inner}
          </Link>
        );
      })}
    </div>
  );
}

/** One collection page: back link, title, its concepts. */
export function CollectionPage({ number, items }: { number: number; items: CollectionItem[] }) {
  return (
    <Shell>
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-2 text-[15px] text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-stone-900"
      >
        <span aria-hidden="true">&larr;</span> All collections
      </Link>
      <h1 className="mt-6 text-center font-serif text-[2.5rem] font-normal leading-tight sm:text-[3.5rem]">
        Collection {number}
      </h1>
      <div className="mt-12">
        <ConceptGrid items={items} />
      </div>
    </Shell>
  );
}
