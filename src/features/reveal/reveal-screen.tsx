"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Avatar, Button, ButtonLink } from "@/components/ui";
import type { Kept } from "@/data/mock-activity";
import { currentPersonId, fullName, getPerson } from "@/data/mock-family";
import type { Memory, Person } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { markOpened, useOpened } from "./opened";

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
 * A real envelope, photographed from the back, worn and postmarked, with the reader's name written on it in ink and
 * the words the writer added below. The letter is inside, and rises out of it when it opens.
 * The opening is driven by `data-state="opening"` on a parent with the `group` class.
 */
function Envelope({ kept, memory }: Props) {
  const me = getPerson(currentPersonId);
  return (
    <div className="relative aspect-[93/66] w-full max-w-[26rem] -rotate-[1.5deg] animate-[arrive_1.2s_ease-out]">
      {/* Its shadow on the table */}
      <span
        aria-hidden="true"
        className="absolute inset-x-[6%] -bottom-5 h-10 rounded-[50%] bg-[rgb(60_40_20/0.25)] blur-xl"
      />
      {/* The letter inside, which rises out of the top */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-[7%] top-[5%] bottom-[6%] rounded-[2px] bg-paper shadow-[0_1px_4px_rgb(60_40_20/0.22)] transition-transform duration-[900ms] ease-out motion-safe:group-data-[state=opening]:-translate-y-[55%] motion-safe:group-data-[state=opening]:delay-[250ms]",
          memory.photo || memory.video ? "p-[4%]" : "px-[9%] pt-[6%]",
        )}
      >
        <Inside memory={memory} />
      </span>
      {/* The envelope */}
      <span
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden rounded-[2px] shadow-[0_1px_2px_rgb(60_40_20/0.15),0_14px_28px_-16px_rgb(60_40_20/0.55)]"
      >
        <span className="absolute -top-[27.3%] -left-[18.8%] h-[155.2%] w-[137.6%]">
          <Image src="/photos/envelope-stamp.jpg" alt="" fill sizes="600px" loading="eager" className="object-cover" />
        </span>
        {me && (
          <span className="absolute top-[28%] left-[24%] -rotate-[4deg] font-hand text-[clamp(1.6rem,7vw,2.4rem)] text-[#33456B]">
            {me.firstName}
          </span>
        )}
        {kept.note && (
          <span className="absolute top-[50%] left-[26%] max-w-[46%] -rotate-[3deg] font-hand text-[clamp(0.95rem,3.3vw,1.2rem)] leading-snug text-[#33456B]/85">
            {kept.note}
          </span>
        )}
      </span>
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
