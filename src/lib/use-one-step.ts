import { useRef } from "react";

/**
 * For buttons that move from step to step: true for a press, false for a second one right after it, so a double click
 * doesn't skip the step that just came up.
 */
export function useOneStep() {
  const pressed = useRef(-Infinity);
  return () => {
    const now = performance.now();
    if (now - pressed.current < 600) return false;
    pressed.current = now;
    return true;
  };
}
