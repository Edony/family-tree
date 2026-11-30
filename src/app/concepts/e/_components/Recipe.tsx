import { Photo } from "@/components/Photo";
import { recipe } from "./content";
import { Emphasis } from "./ui";

/** A bent wire paperclip. */
function Paperclip() {
  return (
    <svg aria-hidden viewBox="0 0 24 64" className="h-full w-full" fill="none">
      <path
        d="M8 54 V14 a6 6 0 0 1 12 0 v38 a9 9 0 0 1 -18 0 V18"
        stroke="#9aa0a3"
        strokeWidth="2.4"
        strokeLinecap="round"
        style={{ filter: "drop-shadow(1px 1px 1px rgb(0 0 0 / 0.3))" }}
      />
    </svg>
  );
}

/**
 * The family recipe: Grandma's apple cake in her own hand, on a sheet of
 * paper that has been folded, stained and kept in a drawer for fifty years.
 */
export function Recipe() {
  return (
    <section aria-labelledby="recipe-title" className="relative overflow-x-clip bg-e-cream pb-28 pt-20 sm:pb-36 sm:pt-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-20">
        {/* ---------- The sheet of paper ---------- */}
        <div className="relative mx-auto w-full max-w-[520px] -rotate-[2deg] [filter:drop-shadow(0_3px_3px_rgb(60_40_20/0.18))_drop-shadow(0_30px_30px_rgb(60_40_20/0.22))]">
          <article className="e-old-recipe relative px-8 pb-10 pt-12 text-[#3b2a1a] sm:px-12 sm:pb-12 sm:pt-14">
            <h3 className="font-e-pen text-[1.9rem] leading-[1.3] sm:text-[2.2rem]">{recipe.name}</h3>
            <p className="-mt-1 font-e-hand text-[1.5rem] leading-none text-[#6b4c35]">{recipe.subtitle}</p>

            <ul className="mt-6 space-y-0.5 font-e-hand text-[1.45rem] leading-[1.35] sm:text-[1.6rem]">
              {recipe.ingredients.map((item) => (
                <li key={item}>&ndash; {item}</li>
              ))}
            </ul>

            <p className="mt-5 font-e-hand text-[1.4rem] leading-[1.35] sm:text-[1.55rem]">{recipe.method}</p>

            <p className="mt-6 text-right font-e-pen text-[1rem] leading-[1.8] text-[#5a3d22]">&mdash; {recipe.signed}</p>

            {/* added years later, in a blue pen, by her daughter */}
            <p className="absolute right-[7%] top-[34%] max-w-[9rem] rotate-[-7deg] font-e-hand text-[1.45rem] leading-[1.1] text-[#2d4a8a]">
              <svg aria-hidden viewBox="0 0 40 24" className="-ml-8 mb-1 h-5 w-9" fill="none">
                <path d="M38 4 C 26 4, 14 8, 4 20 M4 20 l1 -8 M4 20 l8 -2" stroke="#2d4a8a" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {recipe.margin}
            </p>
          </article>

          {/* her photograph, held on with a paperclip */}
          <figure className="absolute -right-5 -top-10 w-[120px] rotate-[7deg] bg-e-linen p-2 pb-6 shadow-[0_12px_22px_-10px_rgb(60_40_20/0.55)] sm:-right-10 sm:w-[140px]">
            <span className="block aspect-square overflow-hidden">
              <Photo id={recipe.photo} sizes="140px" className="h-full w-full object-cover sepia-[0.35]" />
            </span>
            <span className="absolute -top-5 left-5 block h-14 w-5 rotate-[-4deg]">
              <Paperclip />
            </span>
          </figure>
        </div>

        {/* ---------- A few words ---------- */}
        <div className="text-center lg:text-left">
          <h2 id="recipe-title" className="font-e-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.05] tracking-[-0.01em] text-e-ink">
            <Emphasis text={recipe.title} emClassName="text-e-clay" />
          </h2>
          <p className="mt-5 font-e-hand text-[1.7rem] leading-snug text-e-clay">Every Sunday since 1968.</p>
        </div>
      </div>
    </section>
  );
}
