import Link from "next/link";
import { brand } from "@/config/brand";
import { conceptHref } from "@/config/concepts";
import { closing } from "./content";
import { Emphasis, Wordmark } from "./ui";

/** Where the thread ends: one invitation, and the footer in the same dark green. */
export function Closing() {
  return (
    <div className="relative -mt-px bg-[linear-gradient(180deg,var(--e-cream)_0px,#ece6d8_19px,#e0ddcd_38px,#cdcebd_61px,#b1b7a6_91px,#909c8b_125px,#6d7d6a_160px,#4d5f4c_194px,#334533_228px,#20321f_262px,#152619_296px,#0e1d15_334px,#0b1912_380px)] bg-[#0b1912] pt-[380px] text-e-linen">
      <section id="begin" aria-labelledby="begin-title" className="relative scroll-mt-[var(--proto-bar)] pb-24 pt-6 text-center sm:pb-32">
        {/* the loose end of the thread, coming down into the button */}
        <div aria-hidden className="mx-auto h-24 w-px bg-[linear-gradient(180deg,transparent,var(--e-gold))]" />
        <div aria-hidden className="mx-auto -mt-1 h-2.5 w-2.5 rounded-full bg-e-gold-soft shadow-[0_0_18px_4px_rgb(226_201_143/0.45)]" />

        <div className="mx-auto mt-10 max-w-3xl px-5">
          <h2 id="begin-title" className="font-e-display text-[clamp(2.4rem,6vw,4.8rem)] leading-[1.05] tracking-[-0.01em]">
            <Emphasis text={closing.title} emClassName="text-e-gold-soft" />
          </h2>
          <Link
            href={conceptHref("e", "home")}
            className="mt-10 inline-flex min-h-[60px] items-center rounded-full bg-e-gold-soft px-9 text-[18px] font-semibold text-e-night shadow-[0_14px_50px_-12px_rgb(226_201_143/0.55)] transition-colors hover:bg-e-linen"
          >
            {closing.cta}
          </Link>
        </div>
      </section>

      <footer className="border-t border-e-moss/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-10 text-center sm:px-10 md:flex-row md:justify-between md:text-left">
          <Wordmark />
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-7 gap-y-1 text-[15px]">
            {[
              { label: "Home", href: conceptHref("e", "home") },
              { label: "Timeline", href: conceptHref("e", "timeline") },
              { label: "Family tree", href: conceptHref("e", "tree") },
              { label: closing.login, href: conceptHref("e", "home") },
            ].map((link) => (
              <Link key={link.label} href={link.href} className="inline-flex min-h-[44px] items-center text-e-linen/70 hover:text-e-gold-soft">
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-[14px] text-e-linen/45">&copy; 2026 {brand.name}</p>
        </div>
      </footer>
    </div>
  );
}
