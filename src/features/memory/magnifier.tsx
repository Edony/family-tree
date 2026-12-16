"use client";

import { Search, X } from "lucide-react";
import { useState, type PointerEvent, type ReactNode } from "react";
import { Button } from "@/components/ui";

/** How much larger the words are under the glass, and the glass's radius in pixels */
const ZOOM = 2;
const RADIUS = 96;

/** The button that takes the magnifier out, or puts it away. While it is out, the button is filled in. */
export function MagnifierButton({
  on,
  onChange,
  className,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  className?: string;
}) {
  return (
    <Button
      variant={on ? "primary" : "outline"}
      aria-pressed={on}
      title={on ? "Put the magnifier away" : undefined}
      onClick={() => onChange(!on)}
      icon={on ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
      className={className}
    >
      Magnifier
    </Button>
  );
}

/**
 * A sheet of words that, with the magnifier out, shows a round glass wherever the mouse or a finger is, with the words
 * under it twice as large. The glass is a second copy of the sheet, larger and moved so the same words sit under it;
 * screen readers read the sheet only once.
 */
export function Magnified({ on, className, children }: { on: boolean; className: string; children: ReactNode }) {
  const [at, setAt] = useState<{ x: number; y: number; width: number } | null>(null);

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setAt({ x: event.clientX - box.left, y: event.clientY - box.top, width: event.currentTarget.offsetWidth });
  }

  return (
    <div className="relative">
      <div
        onPointerMove={on ? follow : undefined}
        onPointerDown={on ? follow : undefined}
        onPointerLeave={() => setAt(null)}
        // While the glass is out, a finger moves it instead of scrolling the page.
        style={on ? { touchAction: "none", cursor: "none" } : undefined}
        className={className}
      >
        {children}
      </div>
      {on && at && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 overflow-hidden rounded-full bg-paper shadow-over ring-4 ring-paper"
          style={{ left: at.x - RADIUS, top: at.y - RADIUS, width: RADIUS * 2, height: RADIUS * 2 }}
        >
          <div
            className={className}
            style={{
              width: at.width,
              transform: `translate(${RADIUS - at.x * ZOOM}px, ${RADIUS - at.y * ZOOM}px) scale(${ZOOM})`,
              transformOrigin: "0 0",
            }}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
