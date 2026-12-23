"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState, type FormEvent } from "react";
import { RingMark, Wordmark } from "@/components/brand/wordmark";
import { useAskOnReload } from "@/components/ui";
import { platform } from "@/config/platform";
import { useOneStep } from "@/lib/use-one-step";
import { FirstMemory } from "./first-memory";
import { Progress, StepButtons, type Step } from "./onboarding-parts";
import { saveMemory, whoIsNew, type Memory, type Profile } from "./onboarding-service";
import { today, type Family, type Problems } from "./fields";
import { Together, type TogetherScreen } from "./together";
import "./onboarding.css";

const HOME = "/dashboard";

type Screen = TogetherScreen;

/** One screen for each step, beside the card it makes. */
const stepOf: Record<Screen, string> = {
  family: "Family",
  you: "You",
  memory: "First memory",
};

/**
 * Shown once, on the first visit. Who joined through an invitation already has a family, so starts with themselves.
 * Drawn at the app's size (data-app-shell), since it is the first part of the app.
 */
export function Onboarding() {
  return (
    <div data-app-shell className="flex min-h-dvh flex-col bg-ivory text-ink">
      <Suspense>
        <Welcome />
      </Suspense>
    </div>
  );
}

function Welcome() {
  const params = useSearchParams();
  const invited = params.get("invited") === "1";
  const router = useRouter();
  const member = whoIsNew(invited);
  const screens: Screen[] = invited ? ["you", "memory"] : ["family", "you", "memory"];
  const steps: Step[] = screens.map((screen) => ({ label: stepOf[screen] }));

  // The step is in the address, so the browser's Back goes to the step before, with what was typed still there.
  const at = Math.min(Math.max(Number(params.get("step")) || 1, 1), screens.length) - 1;
  const [moved, setMoved] = useState(false);
  const [tried, setTried] = useState<Screen | null>(null);
  const typed = useRef(false);
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);
  const [family, setFamily] = useState<Family>({
    name: `The ${member.familyName} family`,
    cover: null,
  });
  const [profile, setProfile] = useState<Profile>({
    firstName: member.firstName,
    lastName: member.lastName,
    photo: null,
    born: "",
    birthPlace: "",
    story: "",
    interests: "",
  });
  const [memory, setMemory] = useState<Memory>({
    photo: null,
    title: "",
    year: "",
    day: "",
    story: "",
    privacy: "family",
  });
  const form = useRef<HTMLFormElement>(null);
  const oneStep = useOneStep();

  const screen = screens[at];
  const last = at === screens.length - 1;
  const found = problemsOf(screen, family, profile, memory);
  const problems = tried === screen ? found : {};
  useAskOnReload(() => typed.current && !finished);

  function next() {
    const address = new URLSearchParams(params);
    address.set("step", String(at + 2));
    setTried(null);
    setMoved(true);
    window.history.pushState(null, "", `?${address}`);
    window.scrollTo({ top: 0 });
  }

  async function onContinue(event: FormEvent) {
    event.preventDefault();
    if (saving || !oneStep()) return;
    const first = Object.keys(found)[0];
    if (first) {
      setTried(screen);
      // A photo has no name of its own, and the year may be asked as a whole day.
      const field = [`[name=${first}]:not([type=hidden])`, "[name=day]:not([type=hidden])", "input[type=file]"]
        .map((selector) => form.current?.querySelector<HTMLInputElement>(selector))
        .find(Boolean);
      field?.focus();
      return;
    }
    if (!last) return next();
    setSaving(true);
    await saveMemory({ ...memory, title: memory.title.trim() });
    setFinished(true);
    window.scrollTo({ top: 0 });
  }

  function onSkip() {
    if (!oneStep()) return;
    if (last) return router.push(HOME);
    // A family and a person always have a name: skipping keeps the one they started with.
    if (screen === "family" && !family.name.trim()) setFamily({ ...family, name: `The ${member.familyName} family` });
    if (screen === "you") {
      setProfile({
        ...profile,
        firstName: profile.firstName.trim() || member.firstName,
        lastName: profile.lastName.trim() || member.lastName,
      });
    }
    next();
  }

  const header = (
    <header className="flex min-h-16 items-center justify-between gap-4 px-5 pt-2 sm:px-8 lg:pt-4">
      <span className="text-forest">
        <Wordmark className="max-sm:hidden" />
        <RingMark className="sm:hidden" />
        <span className="sr-only sm:hidden">{platform.name}</span>
      </span>
      {!finished && <Progress steps={steps} current={at} />}
      <span className="max-lg:hidden lg:w-40" />
    </header>
  );

  if (finished) {
    return (
      <>
        {header}
        <FirstMemory memory={memory} familyName={familyName(family, member.familyName)} born={profile.born} />
      </>
    );
  }

  return (
    <>
      {header}
      <main className="flex flex-1 justify-center px-5 pt-6 pb-44 sm:px-8 sm:pt-10 sm:pb-16 lg:items-center lg:pt-6 lg:pb-20">
        <form
          ref={form}
          noValidate
          onSubmit={onContinue}
          onChange={() => (typed.current = true)}
          className="w-full max-w-[36rem] lg:max-w-[62rem]"
        >
          {/* Only the screen eases in; on a phone it only fades, so the buttons fixed to its bottom edge stay put. */}
          <div key={screen} className="ob-enter">
            <Together
              screen={screen}
              family={family}
              onFamily={setFamily}
              profile={profile}
              onProfile={setProfile}
              memory={memory}
              onMemory={setMemory}
              familyName={familyName(family, member.familyName)}
              problems={problems}
              announce={moved}
              actions={
                <StepButtons
                  onBack={at > 0 ? () => oneStep() && window.history.back() : undefined}
                  onSkip={onSkip}
                  next={last ? (saving ? "Saving" : "Save my memory") : "Continue"}
                  busy={saving}
                />
              }
            />
          </div>
        </form>
      </main>
    </>
  );
}

/** "The Bennett family" is shown as "Bennett" in sentences like "in the Bennett family’s story". */
function familyName(family: Family, fallback: string): string {
  const name = family.name
    .trim()
    .replace(/^the\s+/i, "")
    .replace(/\s+family$/i, "");
  return name || fallback;
}

function problemsOf(screen: Screen, family: Family, profile: Profile, memory: Memory): Problems {
  const year = Number(memory.year);
  const now = new Date().getFullYear();
  const all: Record<Screen, Problems> = {
    family: {
      familyName: family.name.trim() ? undefined : "Your family needs a name",
    },
    you: {
      photo: profile.photo ? undefined : "Add a photo, so the family knows it’s you",
      firstName: profile.firstName.trim() ? undefined : "Your first name, please",
      lastName: profile.lastName.trim() ? undefined : "Your last name, please",
    },
    memory: {
      photo: memory.photo ? undefined : "Choose one photo to begin",
      title: memory.title.trim() ? undefined : "Give it a short title",
      year:
        /^\d{4}$/.test(memory.year) && year >= 1800 && year <= now && !(memory.day > today())
          ? undefined
          : memory.day
            ? "Choose a day that has already happened"
            : `The year it happened, like ${now - 40}`,
    },
  };
  return Object.fromEntries(Object.entries(all[screen]).filter(([, problem]) => problem));
}
