import Link from "next/link";
import { conceptHref } from "@/config/concepts";
import { closing, hero } from "./content";
import { Photo } from "@/components/Photo";
import type { PhotoKey } from "@/data/photos";
import { TimelineWheel } from "./TimelineWheel";
import { Wordmark } from "./ui";

/** Soft points of warm light, out of focus: [left %, top %, size px, alpha, delay s]. */
const lights = [
  [6, 18, 200, 0.14, 0],
  [84, 12, 260, 0.11, -6],
  [72, 56, 160, 0.12, -3],
  [14, 62, 140, 0.1, -9],
  [44, 6, 110, 0.09, -12],
  [93, 70, 180, 0.09, -4],
];

/** Faint photographs far behind the wheel: [photo, left %, top %, width px, tilt, delay s]. */
const ghosts: [string, number, number, number, number, number][] = [
  ["margaretAtHome", 3, 8, 170, -8, 0],
  ["wedding1963b", 20, 3, 130, 6, -5],
  ["chestnut1968", 70, 4, 150, -5, -9],
  ["lake1975b", 87, 14, 180, 7, -3],
  ["wedding1992", 1, 44, 140, 5, -11],
  ["tomatoes2022b", 90, 46, 150, -6, -7],
  ["childReading", 10, 66, 160, -4, -13],
  ["walk", 82, 66, 130, 8, -2],
];

/**
 * The opening, in forest green: the family's years turning on an arc of
 * photographs, and under them the words of the memory in the middle, in the
 * voice of whoever was there. The green fades into the cream of the page.
 */
export function Hero() {
  return (
    <section className="relative isolate flex flex-col overflow-x-clip text-e-linen">
      {/* forest green, warm lamp light, film grain, and the fade into cream at the bottom */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--e-night)_0%,var(--e-forest)_45%,var(--e-forest)_64%,#1d4030_69%,#2a4d3b_73%,#3f604c_77%,#5d7a63_81%,#86977f_85%,#adb49c_88.5%,#cdcbb4_91.5%,#e3dccb_94.5%,#efe8da_97.5%,var(--e-cream)_100%)]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_50%_34%,rgb(44_84_64/0.9),transparent_75%)]" />
        <div className="absolute inset-x-0 top-[22%] h-[40%] bg-[radial-gradient(ellipse_45%_50%_at_50%_50%,rgb(226_201_143/0.12),transparent_70%)]" />
        {lights.map(([left, top, size, alpha, delay], i) => (
          <span
            key={i}
            className="e-drift absolute rounded-full blur-2xl"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              background: `rgb(226 201 143 / ${alpha})`,
              animationDelay: `${delay}s`,
            }}
          />
        ))}
        {/* memories in the distance: faint old photographs drifting behind everything */}
        {ghosts.map(([photo, left, top, w, tilt, delay], i) => (
          <span
            key={i}
            className="e-drift absolute overflow-hidden rounded-[6px] bg-e-linen p-[4px] opacity-[0.13] blur-[1.5px] grayscale sepia-[0.4]"
            style={{ left: `${left}%`, top: `${top}%`, width: w, rotate: `${tilt}deg`, animationDelay: `${delay}s`, animationDuration: "22s" }}
          >
            <span className="block aspect-[4/3] overflow-hidden">
              <Photo id={photo as PhotoKey} sizes="200px" className="h-full w-full object-cover" alt="" />
            </span>
          </span>
        ))}
        <div className="e-grain pointer-events-none absolute inset-x-0 top-0 h-[70%] overflow-hidden" />
      </div>

      <header className="relative z-30 flex items-center justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-7">
        <Wordmark />
        <nav aria-label="Account" className="flex items-center gap-2 sm:gap-5">
          <Link
            href={conceptHref("e", "home")}
            className="hidden min-h-[44px] items-center px-2 text-[16px] font-medium text-e-linen/80 hover:text-e-linen sm:inline-flex"
          >
            {closing.login}
          </Link>
          <Link
            href={conceptHref("e", "home")}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full bg-e-gold-soft px-5 text-[15px] font-semibold text-e-night transition-colors hover:bg-e-linen sm:text-[16px]"
          >
            <span className="sm:hidden">Start</span>
            <span className="hidden sm:inline">{closing.cta}</span>
          </Link>
        </nav>
      </header>

      <h1 className="sr-only">{hero.motto}</h1>

      <TimelineWheel variant="hero" className="min-h-[600px] sm:min-h-[680px]" />

      <div className="relative z-20 flex justify-center px-5 pb-56 pt-8 sm:pb-72">
        <Link
          href={conceptHref("e", "home")}
          className="inline-flex min-h-[56px] items-center rounded-full bg-e-gold-soft px-8 text-[17px] font-semibold text-e-night shadow-[0_12px_40px_-12px_rgb(226_201_143/0.55)] transition-colors hover:bg-e-linen"
        >
          {closing.cta}
        </Link>
      </div>
    </section>
  );
}
