import Image from "next/image";
import Link from "next/link";
import { DriftingLeaves, MovingStage } from "./hero-motion";

interface Print {
  spot: string;
  depth: number;
  src: string;
  alt: string;
  caption?: string;
  old?: boolean;
  clip?: boolean;
}

const first: Print = {
  spot: "pr1",
  depth: 18,
  src: "v-family-trees",
  alt: "The Bennett family in an orchard, 1952",
  caption: "Concord, 1952",
  old: true,
};

const prints: Print[] = [
  { spot: "pr7", depth: 30, src: "v-man-girl", alt: "Arthur with his daughter Ruth, 1958", old: true },
  { spot: "pr2", depth: 10, src: "grandpa-girl", alt: "Thomas holding his granddaughter Lucy", caption: "Lucy & Grandpa, 2019" },
  { spot: "pr3", depth: 24, src: "v-couple-baby", alt: "Thomas holding baby Daniel, 1979", old: true },
  { spot: "pr4", depth: 16, src: "v-wedding-car", alt: "Thomas and Eleanor on their wedding day, 1974", caption: "Boston, 1974", old: true, clip: true },
  { spot: "pr5", depth: 26, src: "mother-baby", alt: "Clara with baby Lucy, 2013", caption: "Lucy, 2013" },
  { spot: "pr8", depth: 20, src: "grandma-hug", alt: "Eleanor hugging her granddaughter", caption: "Eleanor’s 75th" },
  { spot: "pr12", depth: 34, src: "v-man-child", alt: "Edmund with a neighbour’s child, 1961", old: true },
  { spot: "pr9", depth: 32, src: "toast", alt: "Christmas at Eleanor’s, 2025" },
  { spot: "pr10", depth: 22, src: "garden-run", alt: "The children running in the garden", caption: "The garden, 2026" },
  { spot: "pr6", depth: 12, src: "beach-family", alt: "The family walking into the sea at Wellfleet", caption: "Wellfleet, 2024" },
];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <MovingStage>
        <PrintFigure {...first} />
        <DriftingLeaves />
        {prints.map((print) => (
          <PrintFigure key={print.spot} {...print} />
        ))}

        <div className="badge" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <defs>
              <path id="badge-ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
            </defs>
            <text>
              <textPath href="#badge-ring">FOUR GENERATIONS · SINCE 1919 · </textPath>
            </text>
          </svg>
          <div className="core">
            <svg width="34" height="34" viewBox="0 0 30 30" fill="none" strokeWidth="1.2">
              <ellipse cx="15" cy="15" rx="13.5" ry="13" stroke="#B08A62" />
              <ellipse cx="14" cy="15.5" rx="9" ry="8.6" stroke="#A9B49E" />
              <ellipse cx="13.4" cy="15.8" rx="4.4" ry="4.1" stroke="#F4EFE4" />
            </svg>
          </div>
        </div>

        <div className="hero-copy">
          <h1 id="hero-title">
            The people you come from, <em>kept close.</em>
          </h1>
          <p>Their faces, their stories and the words you leave them, in one place that lasts.</p>
          <Link className="btn btn-primary" href="/signup">
            Start your family tree
          </Link>
        </div>
      </MovingStage>
    </section>
  );
}

function PrintFigure({ spot, depth, src, alt, caption, old, clip }: Print) {
  // Closer prints cast a larger, softer shadow.
  const k = depth / 34;
  const boxShadow = `0 1px 2px rgba(0,0,0,.25), 0 ${(8 + k * 20).toFixed(0)}px ${(18 + k * 30).toFixed(0)}px -${(10 + k * 10).toFixed(0)}px rgba(0,0,0,${(0.38 + k * 0.28).toFixed(2)})`;
  return (
    <figure className={`print ${spot}`} data-depth={depth} style={{ boxShadow }}>
      {clip && (
        <svg className="clip" viewBox="0 0 16 46" aria-hidden="true">
          <path d="M4 30V7a4 4 0 0 1 8 0v28a6 6 0 0 1-12 0V12" fill="none" stroke="#B08A62" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
      <div className="ph">
        <Image
          className={old ? "old" : undefined}
          src={`/photos/${src}.jpg`}
          alt={alt}
          width={640}
          height={640}
          sizes="(max-width: 900px) 40vw, 260px"
          loading="eager"
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
