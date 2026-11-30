"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

const ink = "#3b2a1a";

/** The rolled letter: a tube of old paper with a red ribbon tied in a bow. */
function Scroll() {
  return (
    <svg viewBox="0 0 420 200" className="h-auto w-full overflow-visible" aria-hidden>
      <defs>
        {/* the roundness of the roll: light across the middle, darker top and bottom */}
        <linearGradient id="e-roll" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a87a45" />
          <stop offset="0.22" stopColor="#d3ab74" />
          <stop offset="0.45" stopColor="#ecd3a6" />
          <stop offset="0.7" stopColor="#d2a870" />
          <stop offset="1" stopColor="#9c6f3d" />
        </linearGradient>
        <radialGradient id="e-roll-end" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#b98a52" />
          <stop offset="1" stopColor="#e2c493" />
        </radialGradient>
        <linearGradient id="e-ribbon-band" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7e3429" />
          <stop offset="0.45" stopColor="#b55a4b" />
          <stop offset="1" stopColor="#843a2e" />
        </linearGradient>
        <linearGradient id="e-ribbon-loop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c06757" />
          <stop offset="1" stopColor="#8a3d31" />
        </linearGradient>
        {/* brown specks of old paper */}
        <filter id="e-specks" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  0 0 0 9 -6.2" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id="e-roll-body">
          <path d="M60 52 H352 a18 50 0 0 1 0 100 H60 a18 50 0 0 1 0 -100 Z" />
        </clipPath>
      </defs>

      <g transform="rotate(-14 210 100)">
        {/* shadow on the table */}
        <ellipse cx="210" cy="170" rx="170" ry="12" fill="rgb(60 40 20 / 0.22)" />

        {/* the roll */}
        <path d="M60 52 H352 a18 50 0 0 1 0 100 H60 a18 50 0 0 1 0 -100 Z" fill="url(#e-roll)" />
        <g clipPath="url(#e-roll-body)">
          <rect x="40" y="50" width="340" height="104" fill="#000" filter="url(#e-specks)" opacity="0.55" />
          {/* the edge of the outside sheet */}
          <path d="M318 52 C 312 80, 314 120, 322 152" stroke="rgb(110 75 35 / 0.45)" strokeWidth="1.4" fill="none" />
        </g>

        {/* the open end, rolled up */}
        <ellipse cx="352" cy="102" rx="18" ry="50" fill="url(#e-roll-end)" stroke="#9c6f3d" strokeWidth="1" />
        {[40, 31, 23, 15, 8].map((ry, i) => (
          <ellipse
            key={ry}
            cx={352 - i * 0.6}
            cy={102 + i * 0.8}
            rx={ry * 0.36}
            ry={ry}
            fill="none"
            stroke="#8a6236"
            strokeWidth="1.1"
            opacity={0.55 + i * 0.08}
          />
        ))}

        {/* the ribbon round the middle */}
        <path d="M176 50 Q 190 47 204 50 L 206 154 Q 191 157 176 154 Z" fill="url(#e-ribbon-band)" />
        <path d="M178 52 L 178 152 M202 52 L 204 152" stroke="#e7a99a" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6" />

        {/* the bow */}
        <g>
          {/* tails */}
          <path d="M186 64 C 170 92, 150 118, 132 146 L 146 143 L 150 156 C 166 126, 182 98, 194 70 Z" fill="url(#e-ribbon-loop)" />
          <path d="M196 66 C 214 96, 230 122, 252 150 L 238 150 L 236 163 C 220 132, 204 102, 188 72 Z" fill="url(#e-ribbon-band)" />
          {/* loops */}
          <path d="M190 62 C 168 34, 132 30, 128 50 C 126 68, 160 72, 190 62 Z" fill="url(#e-ribbon-loop)" />
          <path d="M192 62 C 214 32, 252 30, 256 50 C 258 70, 222 72, 192 62 Z" fill="url(#e-ribbon-loop)" />
          <path d="M190 62 C 170 44, 146 42, 140 52" stroke="rgb(0 0 0 / 0.2)" strokeWidth="1.4" fill="none" />
          <path d="M192 62 C 212 44, 238 42, 244 52" stroke="rgb(0 0 0 / 0.2)" strokeWidth="1.4" fill="none" />
          <path d="M130 52 C 132 40, 160 38, 186 58 M254 52 C 252 40, 224 38, 196 58" stroke="#e7a99a" strokeWidth="0.8" strokeDasharray="3 3" fill="none" opacity="0.55" />
          {/* knot */}
          <rect x="181" y="53" width="20" height="20" rx="6" fill="#8a3c31" />
          <path d="M184 58 Q 191 64 198 58" stroke="rgb(255 210 200 / 0.35)" strokeWidth="1" fill="none" />
        </g>
      </g>
    </svg>
  );
}

/**
 * A letter rolled up and tied with a ribbon. Tap it and it unrolls in the
 * middle of the screen: a sheet of old paper between its two curled ends.
 */
export function RolledLetter({
  from,
  date,
  greeting,
  body,
  signOff,
  signature,
}: {
  from: string;
  date: string;
  greeting: string;
  body: string;
  signOff: string;
  signature: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`A rolled letter from ${from}, tied with a ribbon. Unroll it`}
        className="group block w-full transition-transform duration-500 hover:-translate-y-1 hover:-rotate-2"
      >
        <Scroll />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-e-night/65 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`A letter from ${from}`}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[520px]"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Roll it up again"
              className="absolute -right-2 -top-14 flex h-11 w-11 items-center justify-center rounded-full bg-e-linen/15 text-e-linen hover:bg-e-linen/25"
            >
              <X aria-hidden className="h-5 w-5" />
            </button>
            {/* the top curl */}
            <span aria-hidden className="relative z-10 block h-6 rounded-full bg-[linear-gradient(180deg,#9c6f3d,#e2c493_45%,#c99d64_70%,#8f6334)] shadow-[0_6px_10px_-4px_rgb(60_40_20/0.6)]" />
            {/* the sheet, unrolling from the middle */}
            <div className="e-unroll -my-3 grid">
              <div className="overflow-hidden">
                <article
                  className="relative px-9 pb-10 pt-10 sm:px-12"
                  style={{
                    color: ink,
                    backgroundColor: "#ead6ad",
                    backgroundImage:
                      "radial-gradient(ellipse at 50% 50%, transparent 55%, rgb(120 80 30 / 0.3)), radial-gradient(circle at 18% 78%, rgb(130 85 30 / 0.2) 0 2px, transparent 3px), radial-gradient(circle at 82% 22%, rgb(130 85 30 / 0.18) 0 2px, transparent 3px), radial-gradient(circle at 70% 84%, rgb(130 85 30 / 0.16) 0 3px, transparent 4px)",
                  }}
                >
                  <p className="text-right font-e-pen text-[0.85rem] leading-[1.8] opacity-75">{date}</p>
                  <p className="mt-4 font-e-pen text-[1.2rem] leading-[1.9]">{greeting}</p>
                  <p className="mt-3 font-e-pen text-[1.02rem] leading-[2.05]">{body}</p>
                  <p className="mt-6 font-e-pen text-[1rem] leading-[1.9]">
                    {signOff}
                    <span className="mt-1 block font-e-script text-[2.6rem] leading-none">{signature}</span>
                  </p>
                </article>
              </div>
            </div>
            {/* the bottom curl */}
            <span aria-hidden className="relative z-10 block h-6 rounded-full bg-[linear-gradient(180deg,#8f6334,#c99d64_30%,#e2c493_55%,#9c6f3d)] shadow-[0_-4px_10px_-4px_rgb(60_40_20/0.5)]" />
          </div>
        </div>
      ) : null}
    </>
  );
}
