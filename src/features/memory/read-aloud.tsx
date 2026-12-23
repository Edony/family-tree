"use client";

import { Square, Volume2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { pauseOthers } from "@/lib/one-sound";

const noChange = () => () => {};

/**
 * The most natural English voice the device has. Edge's online "Natural" voices and Chrome's Google voices sound
 * close to a person; the older voices built into Windows sound like a machine, so they come last.
 */
function warmestVoice(): SpeechSynthesisVoice | undefined {
  const english = window.speechSynthesis.getVoices().filter((voice) => voice.lang.startsWith("en"));
  const rank = (voice: SpeechSynthesisVoice) =>
    [
      /natural/i.test(voice.name),
      /google uk english female/i.test(voice.name),
      /google/i.test(voice.name),
      /online/i.test(voice.name),
      !voice.localService,
      voice.lang === "en-GB",
    ].findIndex(Boolean);
  const score = (voice: SpeechSynthesisVoice) => (rank(voice) === -1 ? 99 : rank(voice));
  return english.toSorted((a, b) => score(a) - score(b))[0];
}

/**
 * "Read it to me": the device's own voice reads the memory or letter aloud, slowly, for anyone who finds reading
 * hard. Pressed again, it stops; it also stops on leaving the page. Not shown where the device has no voice.
 */
export function ReadAloud({
  title,
  text,
  by,
  className,
}: {
  title: string;
  text: string;
  by?: string;
  className?: string;
}) {
  const canSpeak = useSyncExternalStore(
    noChange,
    () => "speechSynthesis" in window,
    () => false,
  );
  const [reading, setReading] = useState(false);
  const mine = useRef(false);

  useEffect(() => {
    // Some browsers list their voices only a moment after the page opens; asking early makes them ready in time.
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
  }, []);

  // Leaving stops it at once: for another page, which keeps this one hidden, or by reloading or closing the tab.
  useLayoutEffect(() => {
    function stop() {
      if (!mine.current) return;
      mine.current = false;
      window.speechSynthesis.cancel();
      setReading(false);
    }
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  if (!canSpeak) return null;

  function toggle() {
    const speech = window.speechSynthesis;
    speech.cancel();
    if (reading) {
      mine.current = false;
      setReading(false);
      return;
    }
    const words = new SpeechSynthesisUtterance([title, text, by && `From ${by}`].filter(Boolean).join(".\n\n"));
    const voice = warmestVoice();
    if (voice) words.voice = voice;
    words.lang = voice?.lang ?? "en-GB";
    words.rate = 0.95;
    words.onend = words.onerror = () => {
      mine.current = false;
      setReading(false);
    };
    pauseOthers();
    speech.speak(words);
    mine.current = true;
    setReading(true);
  }

  return (
    <Button
      variant="outline"
      onClick={toggle}
      aria-pressed={reading}
      icon={reading ? <Square aria-hidden="true" className="fill-current" /> : <Volume2 aria-hidden="true" />}
      className={className}
    >
      {reading ? "Stop reading" : "Read it to me"}
    </Button>
  );
}
