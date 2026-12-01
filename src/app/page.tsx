import Link from "next/link";
import { cardClass, collections, Shell } from "@/components/ConceptCollections";

/** The overview: two collections of concepts. Each card opens its collection. */
export default function OverviewPage() {
  return (
    <Shell>
      <h1 className="text-center font-serif text-[2.5rem] font-normal leading-tight sm:text-[3.5rem]">
        Family Tree Concepts
      </h1>

      <div className="mx-auto mt-12 grid max-w-[1040px] gap-6 md:grid-cols-2">
        {collections.map((collection) => (
          <Link key={collection.number} href={collection.href} className={cardClass}>
            {/* three previews from the collection, side by side */}
            <span className="grid aspect-[16/11] grid-cols-3 gap-px overflow-hidden border-b border-stone-300 bg-stone-300">
              {collection.items.slice(0, 3).map((item) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={item.key}
                  src={item.image}
                  alt=""
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              ))}
            </span>
            <span className="flex items-baseline justify-between gap-3 px-6 pb-6 pt-5">
              <span className="font-serif text-[32px] leading-none text-stone-900">Collection {collection.number}</span>
              <span className="text-[13px] uppercase tracking-[0.12em] text-stone-500">
                {collection.items.length} concepts
              </span>
            </span>
          </Link>
        ))}
      </div>
    </Shell>
  );
}
