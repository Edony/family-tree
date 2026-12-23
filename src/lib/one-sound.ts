"use client";

import { useEffect } from "react";

/** Pauses every recording and film that can be heard, except the one given. */
export function pauseOthers(except?: EventTarget | null) {
  document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((one) => {
    if (one !== except && !one.muted) one.pause();
  });
}

/** One sound at a time: when a recording or film starts, any other stops, and so does the voice that reads aloud. */
export function useOneSound() {
  useEffect(() => {
    function onPlay(event: Event) {
      if ((event.target as HTMLMediaElement).muted) return;
      pauseOthers(event.target);
      window.speechSynthesis?.cancel();
    }
    // "play" does not bubble, so it is caught on its way down.
    document.addEventListener("play", onPlay, true);
    return () => document.removeEventListener("play", onPlay, true);
  }, []);
}
