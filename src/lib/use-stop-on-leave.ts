"use client";

import { useEffect, useRef } from "react";

/**
 * A page that is left is kept, hidden, so coming back is instant. What was playing on it stops, as it would on a page
 * that closed: give the returned ref to the element that holds the recordings and films, or to one of them.
 */
export function useStopOnLeave<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const place = ref.current;
    return () => {
      if (!place) return;
      const playing = place instanceof HTMLMediaElement ? [place] : place.querySelectorAll<HTMLMediaElement>("audio, video");
      playing.forEach((one) => one.pause());
    };
  }, []);
  return ref;
}
