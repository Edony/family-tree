import Image from "next/image";
import Link from "next/link";
import { conceptHref } from "@/config/concepts";
import { credits, house, key } from "./content";

const home = conceptHref("f", "home");

/** Renders "*yours*" in italic, in the brown of old ink. */
function Inked({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .map((part, i) =>
          part.startsWith("*") ? (
            <em key={i} className="text-[#8a5a2b]">
              {part.slice(1, -1)}
            </em>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
    </>
  );
}

/**
 * The end of the walk, in daylight: the old house key laid down on linen,
 * left for you. Then a plain linen footer.
 */
export function Closing() {
  return (
    <section
      id="begin"
      aria-labelledby="begin-title"
      className="relative scroll-mt-[var(--proto-bar)] overflow-clip bg-f-linen text-f-ink"
    >
      {/* out of the dark attic, into daylight */}
      <div
        aria-hidden
        className="h-24 bg-[linear-gradient(180deg,#1c110a,#5a4433_35%,#c9bba6_75%,var(--f-linen))] sm:h-32"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-4 px-5 pb-20 sm:px-8 sm:pb-28 md:grid-cols-[1fr_1.1fr] md:gap-10">
        {/* the real key, laid on the cloth */}
        <div className="relative mx-auto aspect-[1/1] w-[min(88vw,520px)] mix-blend-multiply md:order-2">
          <Image
            src={key.src}
            alt="An old iron house key"
            width={key.width}
            height={key.height}
            sizes="(min-width: 768px) 420px, 70vw"
            className="absolute left-1/2 top-1/2 h-[118%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[-32deg] [filter:brightness(1.12)_contrast(1.15)_sepia(0.12)] [mask-image:radial-gradient(ellipse_40%_42%_at_50%_45%,#000_66%,transparent_100%)]"
          />
        </div>

        <div className="md:order-1">
          <p className="font-f-type text-[12px] uppercase tracking-[0.22em] text-f-ink-soft">
            No. 14 · Since 1857
          </p>
          <h2
            id="begin-title"
            className="mt-4 font-f-title text-[clamp(2.6rem,6vw,5rem)] leading-[1] text-f-ink"
          >
            <Inked text={house.closing.title} />
          </h2>
          <p className="mt-5 max-w-[34ch] font-f-body text-[1.2rem] leading-[1.6] text-f-ink-soft sm:text-[1.3rem]">
            {house.closing.text}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href={home}
              className="f-brassplate inline-flex min-h-[54px] items-center rounded-[3px] px-7 font-f-type text-[13px] uppercase tracking-[0.16em]"
            >
              {house.cta}
            </Link>
            <Link
              href={home}
              className="inline-flex min-h-[48px] items-center font-f-body text-[1.1rem] italic text-f-ink underline decoration-f-brass/60 underline-offset-[6px] hover:decoration-f-ink"
            >
              {house.login}
            </Link>
          </div>
        </div>
      </div>

      <footer className="bg-f-linen-deep">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-8 md:grid-cols-[auto_1fr] md:items-end md:gap-16">
          <div>
            <p className="font-f-title text-[2rem] italic leading-none text-f-ink">
              Family Tree
            </p>
            <p className="mt-2 font-f-hand text-[1.3rem] text-f-ink-soft">
              for the ones who come after
            </p>
          </div>
          <div className="font-f-type text-[0.75rem] leading-[1.9] text-f-ink-soft md:text-right">
            <p>
              The house:{" "}
              {credits.map((c, i) => (
                <span key={c.room}>
                  {i > 0 ? ", " : ""}
                  <a
                    href={c.source}
                    className="underline decoration-f-ink-soft/40 underline-offset-2 hover:text-f-ink"
                  >
                    {c.author}
                  </a>
                </span>
              ))}{" "}
              (Unsplash)
            </p>
            <p>A design prototype with a fictional family.</p>
          </div>
        </div>
      </footer>
    </section>
  );
}
