"use client";

import { Bell, GitCommitVertical, Mail, Network, Plus, Users, X, type LucideIcon } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button, ButtonLink, Modal } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ADD_MEMORY } from "@/features/app-shell/places";
import { useOneStep } from "@/lib/use-one-step";

const KEY = "welcome-seen";

/**
 * After the welcome, a small bubble beside each place it talks about, one at a time. Each place on the page says
 * which one it is with data-tour; the one shown on this screen is used, so on a phone the bubble points at the
 * bottom bar, the bell at the top, and at More for Letters for you.
 */
const tips: { at: string; title: string; text: string; Icon: LucideIcon }[] = [
  {
    at: "timeline",
    title: "The Timeline",
    text: "Every memory in the order it happened, from the oldest photograph to today. Tap a year to jump to it.",
    Icon: GitCommitVertical,
  },
  {
    at: "tree",
    title: "The family tree",
    text: "Everyone in the family and how they are related. Tap a person to see their memories.",
    Icon: Network,
  },
  {
    at: "members",
    title: "Family members",
    text: "Everyone in the family in one list, with their stories and photographs.",
    Icon: Users,
  },
  {
    at: "add",
    title: "Add a memory",
    text: "Press here to add a photo, a story, a voice or a recipe. Only your family can see it.",
    Icon: Plus,
  },
  {
    at: "letters",
    title: "Letters for you",
    text: "Letters from your family wait here until the day they open. You can write one too.",
    Icon: Mail,
  },
  {
    at: "notifications",
    title: "Notifications",
    text: "When someone adds a memory or replies to you, you’ll see it here.",
    Icon: Bell,
  },
];
// 0 is the welcome, 1 to 6 the bubbles, 7 "You’re ready".
const READY = tips.length + 1;

/** Whether this browser has seen the tour, kept so "Show me around again" can bring it back from any page. */
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function notSeen(): boolean {
  try {
    return !localStorage.getItem(KEY);
  } catch {
    return false;
  }
}
function setSeen(seen: boolean) {
  try {
    if (seen) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((listener) => listener());
}

/** From the profile menu: the tour starts again on Home, as on the first day. */
export const showTourAgain = () => setSeen(false);

/** The first time Home opens: a welcome in the middle of the screen, a bubble at each place, then "You’re ready". */
export function WelcomeTour() {
  const first = useSyncExternalStore(subscribe, notSeen, () => false);
  const [step, setStep] = useState(0);
  const oneStep = useOneStep();
  // Which way the member is going, so a place not on this screen is passed over in the same direction.
  const [forward, setForward] = useState(true);

  // `?tour=1` shows it again, for trying it out.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tour") === "1") setSeen(false);
  }, []);

  function go(to: number) {
    setForward(to > step);
    setStep(to);
  }
  function finish() {
    setStep(0);
    setSeen(true);
  }

  const tip = tips[step - 1];
  return (
    <>
      <Modal
        open={first && step === 0}
        // The popup also closes on its way to the first bubble; only closing it at the welcome ends the tour.
        onClose={() => step === 0 && finish()}
        title="Welcome to your family’s home"
        description="Here your family keeps its photographs, stories and letters, safe and only for the family. Let us show you where everything is. It takes a minute."
        actions={
          <>
            <Button variant="quiet" onClick={finish}>
              Skip
            </Button>
            <Button onClick={() => go(1)}>Show me around</Button>
          </>
        }
      />
      {first && tip && (
        <Tip
          key={tip.at}
          tip={tip}
          step={step}
          onBack={() => oneStep() && go(step - 1)}
          onNext={() => oneStep() && go(step + 1)}
          onMissing={() => go(forward ? step + 1 : step - 1)}
          onClose={finish}
        />
      )}
      <Modal
        open={first && step === READY}
        onClose={() => step === READY && finish()}
        title="You’re ready"
        description="Start by adding your first memory: a photograph, a story or a recipe your family will keep."
        actions={
          <>
            <Button variant="quiet" onClick={finish}>
              Look around first
            </Button>
            <ButtonLink href={ADD_MEMORY} onClick={finish} icon={<Plus aria-hidden="true" strokeWidth={2.25} />}>
              Add a memory
            </ButtonLink>
          </>
        }
      />
    </>
  );
}

const WIDTH = 320;
const GAP = 14;
const EDGE = 16;

/** The place on this screen a bubble points at. */
const spotOf = (name: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find((spot) => spot.getClientRects().length > 0);

/**
 * One bubble, beside its place: to the right of the menu on a computer, above or below it on a phone. The place
 * glows gold; the page stays in view behind it.
 */
function Tip({
  tip,
  step,
  onBack,
  onNext,
  onMissing,
  onClose,
}: {
  tip: (typeof tips)[number];
  step: number;
  onBack: () => void;
  onNext: () => void;
  onMissing: () => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<{ box: DOMRect; round: string; width: number; height: number } | null>(null);

  useEffect(() => {
    // Looked for each time: a turned tablet can go from the bottom bar to the menu, where the place is another one.
    const measure = () => {
      const spot = spotOf(tip.at);
      if (!spot) return onMissing();
      // The ring takes the place's own shape; on a phone's bottom bar, the round pill around the icon.
      const shape = spot.querySelector<HTMLElement>("[data-tour-shape]") ?? spot;
      setView({
        box: shape.getBoundingClientRect(),
        round: getComputedStyle(shape).borderRadius,
        // Without the scroll bar, so the bubble keeps clear of it too.
        width: document.documentElement.clientWidth,
        height: innerHeight,
      });
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    spotOf(tip.at)?.scrollIntoView({ block: "nearest" });
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      document.removeEventListener("keydown", escape);
    };
  }, [tip.at, onMissing, onClose]);

  if (!view) return null;
  const { box, round, width, height } = view;
  const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);
  const bubble = Math.min(WIDTH, width - EDGE * 2);
  // Beside a place on the left of the screen when there is room; otherwise above it, or below one near the top.
  const beside = box.left < width / 2 && box.right + GAP + bubble <= width - EDGE;
  const below = !beside && box.top < height / 2;
  const left = beside ? box.right + GAP : clamp(box.left + box.width / 2 - bubble / 2, EDGE, width - bubble - EDGE);
  const top = beside ? clamp(box.top + box.height / 2 - 48, EDGE, height - 280) : below ? box.bottom + GAP : undefined;
  const bottom = beside || below ? undefined : height - box.top + GAP;
  const middle = clamp(box.left + box.width / 2 - left - 6, 16, bubble - 28);
  const arrow = beside
    ? { left: -6, top: box.top + box.height / 2 - (top ?? 0) - 6 }
    : below
      ? { left: middle, top: -6 }
      : { left: middle, bottom: -6 };
  const { Icon } = tip;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed z-40 shadow-[0_0_0_2px_var(--color-paper),0_0_0_5px_var(--color-gold),0_0_0_9px_rgb(176_138_98/0.3)]"
        style={{ left: box.left, top: box.top, width: box.width, height: box.height, borderRadius: round }}
      />
      <div
        role="dialog"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        className="fixed z-50 grid animate-rise gap-3 rounded-xl bg-paper p-5 text-ink shadow-over ring-1 ring-line"
        style={{ left, top, bottom, width: bubble }}
      >
        <span aria-hidden="true" className="absolute size-3 rotate-45 bg-paper" style={arrow} />
        <div className="flex items-center gap-3 pr-8">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sage-light text-forest">
            <Icon aria-hidden="true" className="size-5.5" strokeWidth={1.75} />
          </span>
          <h2 id="tour-title" className="text-[1.375rem] leading-tight">
            {tip.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-full text-ink-soft hover:bg-linen hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
          <span className="sr-only">End the tour</span>
        </button>
        <p id="tour-text" className="text-lg leading-snug text-ink-soft">
          {tip.text}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <span className="mr-auto flex gap-1.5" role="img" aria-label={`Step ${step} of ${tips.length}`}>
            {tips.map((each, index) => (
              <span
                key={each.at}
                className={cn("size-2 rounded-full", index < step ? "bg-forest" : "bg-line")}
                aria-hidden="true"
              />
            ))}
          </span>
          <Button variant="quiet" onClick={onBack} className="min-h-11">
            Back
          </Button>
          <Button autoFocus onClick={onNext} className="min-h-11 px-5">
            Next
          </Button>
        </div>
      </div>
    </>
  );
}
