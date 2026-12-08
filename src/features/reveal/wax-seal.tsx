import { useId } from "react";

/**
 * A seal of red wax, pressed with an initial. The wax is poured, so its edge is never quite round, and it is matte,
 * with only a soft sheen where the light falls. The initial is pressed into it, standing up from the dish the stamp leaves.
 */
export function WaxSeal({ initial, className }: { initial: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        {/* Poured wax: an uneven edge, then light from the top left on its rounded surface */}
        <filter id={`${id}-wax`} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="11" result="noise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
            result="shape"
          />
          <feGaussianBlur in="shape" stdDeviation="3" result="soft" />
          <feSpecularLighting
            in="soft"
            surfaceScale="3.5"
            specularConstant="0.45"
            specularExponent="9"
            lightingColor="#ffd8c8"
            result="sheen"
          >
            <fePointLight x="10" y="0" z="70" />
          </feSpecularLighting>
          <feComposite in="sheen" in2="shape" operator="in" result="sheenOnWax" />
          <feComposite in="shape" in2="sheenOnWax" operator="arithmetic" k1="0" k2="1" k3="0.4" k4="0" />
        </filter>
        {/* The flat dish the stamp leaves, a little darker, with its rim in shadow above and caught by the light below */}
        <radialGradient id={`${id}-dish`} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#8A2A1E" />
          <stop offset="1" stopColor="#6E1E15" />
        </radialGradient>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="g" />
          <feColorMatrix in="g" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.22 0" result="dots" />
          <feComposite in="dots" in2="SourceGraphic" operator="in" />
        </filter>
      </defs>

      <circle cx="50" cy="50" r="41" fill="#86241A" filter={`url(#${id}-wax)`} />
      <circle cx="50" cy="50" r="41" fill="#000" filter={`url(#${id}-grain)`} opacity="0.5" />

      <circle cx="50" cy="50" r="27.5" fill={`url(#${id}-dish)`} />
      <circle cx="49.3" cy="49.3" r="27.5" fill="none" stroke="#4E120B" strokeOpacity="0.55" strokeWidth="2.2" />
      <circle cx="50.8" cy="50.8" r="27.5" fill="none" stroke="#D27A63" strokeOpacity="0.35" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="23.5" fill="none" stroke="#5A160E" strokeOpacity="0.35" strokeWidth="0.8" />

      {/* The initial stands up out of the dish, as a stamp leaves it: lit above, in shadow below */}
      {[
        { dx: 0.9, fill: "#3A0C06", opacity: 0.65 },
        { dx: -0.6, fill: "#EFA58C", opacity: 0.6 },
        { dx: 0, fill: "#9C3526", opacity: 1 },
      ].map((layer) => (
        <text
          key={layer.dx}
          x={50 + layer.dx}
          y={61 + layer.dx}
          textAnchor="middle"
          fontSize="34"
          fontStyle="italic"
          fill={layer.fill}
          fillOpacity={layer.opacity}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {initial}
        </text>
      ))}
    </svg>
  );
}
