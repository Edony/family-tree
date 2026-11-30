"use client";

import { Heart } from "lucide-react";
import { useState } from "react";

interface HeartButtonProps {
  count: number;
  className?: string;
  /** Extra classes while the heart is given. */
  activeClassName?: string;
  iconClassName?: string;
}

/**
 * A heart you can give and take back. The count lives only in the browser:
 * this is a prototype, nothing is saved. Each concept passes its own classes.
 */
export function HeartButton({ count, className = "", activeClassName = "", iconClassName = "h-6 w-6" }: HeartButtonProps) {
  const [given, setGiven] = useState(false);
  const total = count + (given ? 1 : 0);

  return (
    <button
      type="button"
      aria-pressed={given}
      onClick={() => setGiven((value) => !value)}
      className={`${className} ${given ? activeClassName : ""}`}
    >
      <Heart className={iconClassName} fill={given ? "currentColor" : "none"} strokeWidth={1.75} aria-hidden />
      <span>
        {total === 0 ? "Give the first heart" : `${total} ${total === 1 ? "heart" : "hearts"}`}
      </span>
    </button>
  );
}
