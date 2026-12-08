"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Avatar, Button, ButtonLink } from "@/components/ui";
import type { Kept } from "@/data/mock-activity";
import { fullName } from "@/data/mock-family";
import type { Memory, Person } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { markOpened, useOpened } from "./opened";
import { WaxSeal } from "./wax-seal";

interface Props {
  kept: Kept;
  memory: Memory;
  from: Person;
}

const HOME = "/dashboard";

/** How long the opening takes before the memory itself comes in. Shorter when the device asks for less motion. */
const OPENING_MS = { letter: 2500, passing: 1500, still: 450 };

/**
 * The screen a member sees the first time a memory left for them is opened. Nothing else is on it:
 * no menus, no bars, only who left it and one button. A memory kept for a day opens like a letter;
 * one given after its author's passing is quieter, and simply grows light.
 */
export function RevealScreen(props: Props) {
  const opened = useOpened(props.kept.id);
  const router = useRouter();
  const after = props.memory.privacy === "after-passing";

  // Opened before: the screen is for the first time only.
  useEffect(() => {
    if (opened) router.replace(`/memories/${props.kept.id}`);
  }, [opened, router, props.kept.id]);

  const background = after ? "bg-[#EEEAE2]" : "bg-ivory";
  if (opened !== false) return <main className={cn("min-h-dvh", background)} />;
  return (
    <Suspense fallback={<main className={cn("min-h-dvh", background)} />}>
      <WhenItIsTime {...props} after={after} />
    </Suspense>
  );
}

/** Nothing opens before its day, not even from a link. */
function WhenItIsTime({ after, ...props }: Props & { after: boolean }) {
  const today = useToday();
  if (today < props.kept.opensOn) return <NotYet {...props} />;
  return after ? <AfterPassing {...props} /> : <OnItsDay {...props} today={today} />;
}

/**
 * Before its day. When its author chose to let the member know, the sealed letter is shown with the day it opens;
 * when it is to be a surprise, there is nothing to see, and the member is taken Home.
 */
function NotYet({ kept, memory, from }: Props) {
  const router = useRouter();
  const told = memory.privacy === "on-date" && memory.reveal?.tell;
  useEffect(() => {
    if (!told) router.replace(HOME);
  }, [told, router]);
  if (!told) return <main className="min-h-dvh bg-ivory" />;
  return (
    <main className="grid min-h-dvh place-items-center overflow-hidden bg-ivory px-6 py-12">
      <div className="grid w-full max-w-lg justify-items-center gap-12 text-center">
        <Envelope kept={kept} memory={memory} from={from} />
        <div className="grid justify-items-center gap-4">
          <h1 className="max-w-[18em] font-display text-[clamp(1.875rem,5.5vw,2.625rem)] leading-[1.2] text-balance text-ink">
            {kept.who ?? from.firstName}’s letter opens on {formatDate(kept.opensOn)}.
          </h1>
          <p className="text-lg text-ink-soft">It will be waiting for you here.</p>
        </div>
        <ButtonLink href={HOME} variant="outline" size="lg" className="min-w-48">
          Back to Home
        </ButtonLink>
      </div>
    </main>
  );
}

function useOpening(id: string, kind: "letter" | "passing") {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  function open() {
    if (opening) return;
    setOpening(true);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        markOpened(id);
        router.push(`/memories/${id}`);
      },
      still ? OPENING_MS.still : OPENING_MS[kind],
    );
  }
  return { opening, open };
}

const firstLetterLow = (words: string) => words.charAt(0).toLowerCase() + words.slice(1);

/**
 * A paper envelope, seen from the back: two side folds, the pocket, the flap closed with red wax pressed with the
 * initial of the person who wrote it, and the words they wrote on it. Inside, the letter, which rises when it opens.
 * The opening is driven by `data-state="opening"` on a parent with the `group` class.
 */
function Envelope({ kept, memory, from }: Props) {
  return (
    <div className="relative aspect-[16/10] w-full max-w-[26rem] -rotate-[1.5deg] animate-[arrive_1.2s_ease-out]">
      {/* Its shadow on the table */}
      <span
        aria-hidden="true"
        className="absolute inset-x-[6%] -bottom-5 h-10 rounded-[50%] bg-[rgb(60_40_20/0.28)] blur-xl"
      />
      {/* The inside of the envelope, and the letter in it */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-[3px] bg-[#C9BBA2] shadow-[inset_0_14px_26px_rgb(50_35_20/0.32)]"
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-[6%] top-[5%] bottom-[4%] z-10 rounded-[2px] bg-paper shadow-[0_1px_4px_rgb(60_40_20/0.22)] transition-transform duration-[900ms] ease-out motion-safe:group-data-[state=opening]:-translate-y-[48%] motion-safe:group-data-[state=opening]:delay-[650ms]",
          memory.photo || memory.video ? "p-[4%]" : "px-[9%] pt-[6%]",
        )}
      >
        <Inside memory={memory} />
      </span>
      {/* The side folds, then the pocket, each with the faint line of its fold */}
      <span aria-hidden="true" className="absolute inset-0 z-20 drop-shadow-[0_0_1px_rgb(110_80_45/0.35)]">
        <span className="absolute inset-0 rounded-l-[3px] bg-[#ECE4D4] [clip-path:polygon(0_0,50%_55%,0_100%)]">
          <span className="absolute inset-0 bg-[linear-gradient(to_right,transparent_60%,rgb(80_60_40/0.06))]" />
          <span className="absolute inset-0 paper-grain" />
        </span>
        <span className="absolute inset-0 rounded-r-[3px] bg-[#E6DDCB] [clip-path:polygon(100%_0,50%_55%,100%_100%)]">
          <span className="absolute inset-0 bg-[linear-gradient(to_left,transparent_60%,rgb(80_60_40/0.07))]" />
          <span className="absolute inset-0 paper-grain" />
        </span>
      </span>
      <span aria-hidden="true" className="absolute inset-0 z-20 drop-shadow-[0_-1px_1px_rgb(110_80_45/0.3)]">
        <span className="absolute inset-0 rounded-b-[3px] bg-[linear-gradient(to_bottom,#F3EDE2,#ECE4D4)] [clip-path:polygon(0_100%,50%_46%,100%_100%)]">
          <span className="absolute inset-0 paper-grain" />
        </span>
      </span>
      {kept.note && (
        <span className="absolute inset-x-[20%] bottom-[7%] z-20 text-center font-hand text-[clamp(0.95rem,3.3vw,1.2rem)] leading-snug text-walnut">
          {kept.note}
        </span>
      )}
      {/* The flap, which turns back when the letter is opened */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-30 h-[58%] origin-top drop-shadow-[0_3px_3px_rgb(60_40_20/0.2)] [transition:transform_750ms_ease-in-out_150ms,z-index_0s_linear_520ms] motion-safe:group-data-[state=opening]:z-[5] motion-safe:group-data-[state=opening]:[transform:perspective(1000px)_rotateX(180deg)]"
      >
        <span className="absolute inset-0 rounded-t-[3px] bg-[linear-gradient(to_bottom,#EEE7D9,#E4DAC6)] [clip-path:polygon(0_0,100%_0,50%_100%)]">
          <span className="absolute inset-0 paper-grain" />
        </span>
      </span>
      {/* The wax seal, pressed with an initial */}
      <WaxSeal
        initial={from.firstName.charAt(0)}
        className="absolute top-[58%] left-1/2 z-40 size-[4.5rem] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_2px_2px_rgb(50_20_10/0.35)] transition duration-300 group-data-[state=opening]:scale-90 group-data-[state=opening]:opacity-0 sm:size-20"
      />
    </div>
  );
}

/** What is in the envelope, as much of it as shows when it rises: a photograph, a film, or the first line of a letter. */
function Inside({ memory }: { memory: Memory }) {
  if (memory.photo) {
    return (
      <span className="relative block h-[62%] w-full overflow-hidden bg-linen">
        <Image src={memory.photo.src} alt="" fill sizes="400px" loading="eager" className="object-cover" />
      </span>
    );
  }
  if (memory.video) {
    return (
      <span className="grid h-[62%] w-full place-items-center bg-forest-deep">
        <Play className="size-8 text-on-forest/80" strokeWidth={1.5} />
      </span>
    );
  }
  return (
    <>
      <span className="block font-hand text-[clamp(1rem,3.4vw,1.25rem)] text-[#5A5F58]">
        {memory.text.split("\n")[0]}
      </span>
      <span className="mt-[4%] block h-[55%] bg-[repeating-linear-gradient(transparent_0_1.25rem,var(--color-line)_1.25rem_calc(1.25rem+1px))]" />
    </>
  );
}

/** A memory kept for a day: a sealed envelope, opened with one button. */
function OnItsDay({ kept, memory, from, today }: Props & { today: string }) {
  const { opening, open } = useOpening(kept.id, "letter");
  const who = kept.who ?? from.firstName;
  const onTheDay = kept.opensOn === today;
  return (
    <main
      data-state={opening ? "opening" : "closed"}
      className="group grid min-h-dvh place-items-center overflow-hidden bg-ivory px-6 py-12"
    >
      <div className="grid w-full max-w-lg justify-items-center gap-12 text-center transition-opacity duration-700 ease-in-out group-data-[state=opening]:opacity-0 motion-safe:group-data-[state=opening]:delay-[1750ms]">
        <Envelope kept={kept} memory={memory} from={from} />

        <div className="grid justify-items-center gap-4 transition-opacity duration-500 group-data-[state=opening]:opacity-0">
          <h1 className="max-w-[18em] font-display text-[clamp(1.875rem,5.5vw,2.625rem)] leading-[1.2] text-balance text-ink">
            {onTheDay ? `${who} left this for you to open today.` : `${who} left this for you.`}
          </h1>
          <p className="flex max-w-[34em] items-center gap-3 text-left text-lg text-ink-soft lining-nums">
            <Avatar name={fullName(from)} photo={from.photo} size="sm" decorative />
            <span>
              Written on {formatDate(memory.addedOn)}
              {onTheDay ? "." : `, and kept sealed until ${formatDate(kept.opensOn)}.`}
            </span>
          </p>
        </div>

        <Button
          size="lg"
          onClick={open}
          disabled={opening}
          className="min-w-48 transition-opacity duration-300 group-data-[state=opening]:opacity-0"
        >
          Open
        </Button>
      </div>
    </main>
  );
}

/** A memory given after its author's passing: their face, the years of their life, and one quiet line. */
function AfterPassing({ kept, memory, from }: Props) {
  const { opening, open } = useOpening(kept.id, "passing");
  const years = `${from.birthDate.slice(0, 4)} – ${from.deathDate?.slice(0, 4) ?? ""}`;
  const who = kept.who ? firstLetterLow(kept.who) : from.firstName;
  return (
    <main
      data-state={opening ? "opening" : "closed"}
      className="group grid min-h-dvh place-items-center bg-[#EEEAE2] px-6 py-16"
    >
      <div className="grid max-w-lg animate-[arrive_1.6s_ease-out] justify-items-center gap-10 text-center transition-opacity duration-[1200ms] ease-in-out group-data-[state=opening]:opacity-0 motion-reduce:duration-300">
        <div className="grid justify-items-center gap-5">
          <span className="rounded-full p-1.5 ring-1 ring-line-strong">
            <Image
              src={from.photo}
              alt=""
              width={160}
              height={160}
              className="size-32 rounded-full object-cover grayscale sm:size-36"
            />
          </span>
          <div className="grid gap-1">
            <p className="font-display text-2xl text-ink">
              {from.firstName} {from.lastName}
            </p>
            <p className="text-ink-soft lining-nums">{years}</p>
          </div>
        </div>
        <h1 className="max-w-[16em] font-display text-[clamp(1.75rem,5vw,2.375rem)] leading-[1.25] font-normal text-balance text-ink">
          {memory.photo || memory.video
            ? `${kept.who ?? from.firstName} left this for you, kept until now.`
            : `Words ${who} left for you, kept until now.`}
        </h1>
        <Button size="lg" variant="outline" onClick={open} disabled={opening} className="min-w-48">
          Open
        </Button>
      </div>
    </main>
  );
}
