import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const EVERYONE = 6;

/** The family is already there, and gathers on the branches again as the page opens. */
export function useFamilyGathering(): number {
  const reduced = useReducedMotion();
  const [grown, setGrown] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setGrown((now) => (now < EVERYONE ? now + 1 : now)), 260);
    return () => clearInterval(timer);
  }, [reduced]);
  return reduced ? EVERYONE : grown;
}
