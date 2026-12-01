"use client";

import { useEffect, useRef, useState } from "react";
import { entries, guestbook, house } from "./content";
import { Title } from "./HallwayHero";
import { Scene, useSize } from "./scene";

/**
 * The guestbook on the hall table: a real book open on a real table, and the
 * family's entries writing themselves onto its pages, one gathering at a time.
 */
export function Guestbook() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const size = useSize(stage, { w: 1280, h: 760 });
  const [writing, setWriting] = useState(false);

  // Start writing the first time the book comes into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWriting(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="guestbook-title"
      className="relative overflow-clip bg-[#2a170d] text-f-cream sm:h-[clamp(620px,92vh,960px)]"
      data-writing={writing ? "true" : "false"}
    >
      {/* on the phone the words sit above the book, on a wider screen beside it */}
      <h2
        id="guestbook-title"
        className="relative z-10 max-w-[13ch] px-5 pb-6 pt-14 font-f-title text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[1.05] sm:absolute sm:left-[5%] sm:top-1/2 sm:-translate-y-1/2 sm:p-0"
      >
        <Title text={house.guestbook.title} />
      </h2>

      <div
        ref={stage}
        className="relative h-[540px] overflow-clip sm:absolute sm:inset-0 sm:h-auto"
      >
        <Scene room={guestbook} size={size} onStory={() => {}}>
          {entries.map((e, i) => (
            <div
              key={e.when}
              className="f-write absolute text-[#2b1d14]"
              style={
                {
                  left: `${e.left}%`,
                  top: `${e.top}%`,
                  width: "23.5%",
                  rotate: `${e.tilt}deg`,
                  "--d": `${400 + i * 900}ms`,
                } as React.CSSProperties
              }
            >
              <p
                className="font-f-type uppercase tracking-[0.12em] text-[#6b4a2c]"
                style={{ fontSize: "calc(var(--u) * 0.7)" }}
              >
                {e.when}
              </p>
              <p
                className="font-f-hand leading-[1.45]"
                style={{
                  fontSize: "calc(var(--u) * 1.2)",
                  marginTop: "calc(var(--u) * 0.4)",
                }}
              >
                {e.text}
              </p>
              <p
                className="text-right font-f-hand"
                style={{
                  fontSize: "calc(var(--u) * 1.2)",
                  marginTop: "calc(var(--u) * 0.25)",
                }}
              >
                &mdash; {e.by}
              </p>
            </div>
          ))}
        </Scene>

        {/* the dark wood to the left of the book, under the words */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-[45%] bg-[linear-gradient(90deg,rgb(28_15_8/0.7),transparent)] max-sm:hidden"
        />
      </div>
    </section>
  );
}
