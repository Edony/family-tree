"use client";

import { useState, useSyncExternalStore } from "react";
import { Button, Modal } from "@/components/ui";

const KEY = "welcome-seen";

/** A short look around, in a few calm steps, so nobody has to guess where things are. */
const steps = [
  {
    title: "Welcome to your family’s home",
    text: "Everything your family keeps is here, safe and only for the family. Here is a short look around.",
  },
  {
    title: "The Timeline",
    text: "Every memory in the year it happened, from the oldest photograph to today. You find it in the menu.",
  },
  {
    title: "Add a memory",
    text: "A photo, a story, a voice or a recipe. Press Add memory, and the whole family can see it.",
  },
  {
    title: "Letters for you",
    text: "Write a letter that opens on a day you choose. Letters left for you wait there until you open them.",
  },
];

const noChange = () => () => {};

/** Not seen yet in this browser, or asked for again with `?tour=1`. Never on the server. */
function firstVisit(): boolean {
  try {
    return !localStorage.getItem(KEY) || new URLSearchParams(window.location.search).get("tour") === "1";
  } catch {
    return false;
  }
}

/** The first time Home opens, a short tour of four steps. Skip or the last step closes it for good. */
export function WelcomeTour() {
  const first = useSyncExternalStore(noChange, firstVisit, () => false);
  const [done, setDone] = useState(false);
  const [at, setAt] = useState(0);
  const step = steps[at];
  const last = at === steps.length - 1;

  function finish() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setDone(true);
  }

  return (
    <Modal
      open={first && !done}
      onClose={finish}
      title={step.title}
      description={step.text}
      actions={
        <>
          <span className="self-center text-ink-soft lining-nums sm:mr-auto">
            {at + 1} of {steps.length}
          </span>
          {!last && (
            <Button variant="quiet" onClick={finish}>
              Skip
            </Button>
          )}
          <Button onClick={() => (last ? finish() : setAt(at + 1))}>{last ? "Let’s begin" : "Next"}</Button>
        </>
      }
    />
  );
}
