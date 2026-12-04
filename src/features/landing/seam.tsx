const curves = {
  a: "M0 0H1440V38C1180 92 900 70 700 52C470 32 230 30 0 72Z",
  b: "M0 0H1440V60C1210 20 980 18 720 40C470 62 240 66 0 30Z",
  c: "M0 0H1440V44C1180 84 940 80 720 56C500 32 250 30 0 66Z",
  d: "M0 0H1440V30C1200 74 960 82 720 60C480 38 240 40 0 70Z",
};

type Colour = "forest" | "forest-deep" | "ivory" | "linen" | "sage-light";

/** The soft curve between two sections. The first pixels are painted in the colour above, so no hairline shows. */
export function Seam({ from, to, curve }: { from: Colour; to: Colour; curve: keyof typeof curves }) {
  return (
    <svg
      className="seam"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ background: `linear-gradient(var(--color-${from}) 6px, var(--color-${to}) 6px)` }}
    >
      <path d={curves[curve]} fill={`var(--color-${from})`} />
    </svg>
  );
}
