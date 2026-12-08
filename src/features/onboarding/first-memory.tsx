"use client";

import { CircleAlert } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Button, ButtonLink, TextInput } from "@/components/ui";
import { emailError } from "@/features/account/rules";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { inviteRelative, type Memory } from "./onboarding-service";

const HOME = "/dashboard";
const TRAVEL_MS = 2200;

interface FirstMemoryProps {
  memory: Memory;
  familyName: string;
  /** "YYYY-MM-DD", when they gave it */
  born: string;
}

/** The reward: time runs back from today to the year of the memory, and the memory settles into its place. */
export function FirstMemory({ memory, familyName, born }: FirstMemoryProps) {
  const reduced = useReducedMotion();
  const year = Number(memory.year);
  const now = new Date().getFullYear();
  const bornYear = born ? Number(born.slice(0, 4)) : null;
  const first = Math.floor((Math.min(year, bornYear ?? year) - 4) / 10) * 10;
  const span = Math.max(now - first, 1);
  const at = (y: number) => ((y - first) / span) * 100;
  const decades = Array.from({ length: Math.floor((now - first) / 10) + 1 }, (_, i) => first + i * 10);

  const travelled = useTravel(reduced);
  const shownYear = Math.round(now + (year - now) * travelled);
  const landed = travelled >= 1;

  return (
    <main className="flex flex-1 flex-col items-center px-5 pt-6 pb-12 sm:px-8 sm:pt-8">
      <div className="text-center" aria-live="polite">
        <h1 className="text-[clamp(2.25rem,8.4vw,3.25rem)] leading-[1.08] font-light text-balance text-forest">
          {landed ? "Your first memory is in its place" : "Going back in time…"}
        </h1>
        <p
          className={cn(
            "mt-3 text-lg text-ink-soft transition-opacity duration-700 sm:text-xl",
            landed ? "opacity-100" : "opacity-0",
          )}
        >
          {year}, in the {familyName} family’s story.
        </p>
      </div>

      <div aria-hidden="true" className="relative mt-6 w-full max-w-5xl sm:mt-8">
        <div className="relative h-[17rem] sm:h-[18rem] short:h-[14rem]">
          <figure
            className={cn("tl-card absolute bottom-7 w-40 sm:w-44 short:w-32", landed && "is-landed")}
            style={
              {
                left: `clamp(5.5rem, ${at(year)}%, calc(100% - 5.5rem))`,
              } as CSSProperties
            }
          >
            <div className="rotate-[-2.5deg] rounded-md bg-paper p-2 pb-3 shadow-over ring-1 ring-line">
              {memory.photo && (
                // eslint-disable-next-line @next/next/no-img-element -- a photo from this device, not from the site
                <img src={memory.photo.url} alt="" className="aspect-[4/5] w-full rounded-sm object-cover" />
              )}
              <figcaption className="mt-2 px-1 font-display text-lg leading-tight text-ink">{memory.title}</figcaption>
            </div>
          </figure>
          <span
            className={cn(
              "absolute bottom-0 h-7 w-0.5 -translate-x-1/2 bg-gold transition-opacity duration-500",
              landed ? "opacity-100" : "opacity-0",
            )}
            style={{ left: `${at(year)}%` }}
          />
        </div>

        <div className="relative h-20">
          <span className="absolute inset-x-0 top-3 h-0.5 rounded-full bg-line-strong" />
          {decades.map((decade, i) => (
            <span
              key={decade}
              className={cn(
                "absolute top-3 -translate-x-1/2 transition-opacity",
                i % 2 === 1 && "max-sm:hidden",
                // The year of the memory sits here: the decade gives way to it.
                Math.abs(decade - shownYear) < 6 && "opacity-0",
                // On a phone the decades sit closer together, so it needs more room.
                Math.abs(decade - shownYear) < 11 && "max-sm:opacity-0",
              )}
              style={{ left: `${at(decade)}%` }}
            >
              <span className="mx-auto block h-2.5 w-0.5 -translate-y-1 bg-line-strong" />
              <span className="mt-1.5 block font-display text-base text-ink-soft lining-nums">{decade}</span>
            </span>
          ))}
          {bornYear && bornYear !== year && <Marker left={at(bornYear)} label="You were born" year={bornYear} />}
          <Marker left={100} label="Today" year={now} />
          <span className="absolute top-3 grid -translate-1/2 place-items-center" style={{ left: `${at(shownYear)}%` }}>
            <span className={cn("size-5 rounded-full bg-gold ring-6 ring-gold/25", landed && "tl-pulse")} />
            <span className="absolute top-6 rounded-full bg-forest px-2.5 py-0.5 font-display text-lg text-on-forest lining-nums">
              {shownYear}
            </span>
          </span>
        </div>
      </div>

      <div
        className={cn(
          "mt-8 w-full max-w-[31rem] transition-all duration-700",
          landed ? "opacity-100" : "translate-y-3 opacity-0",
        )}
      >
        {landed && <InviteOne memory={memory} familyName={familyName} />}
      </div>
    </main>
  );
}

function Marker({ left, label, year }: { left: number; label: string; year: number }) {
  return (
    <span className="absolute top-3 -translate-x-1/2 max-sm:hidden" style={{ left: `${left}%` }}>
      <span className="mx-auto block size-2.5 -translate-y-1 rounded-full bg-forest" />
      <span
        className={cn(
          "absolute top-9 text-sm whitespace-nowrap text-ink-soft",
          // Near an edge the words grow inwards, so they are never cut off.
          left > 85 ? "right-0" : left < 15 ? "left-0" : "left-1/2 -translate-x-1/2",
        )}
      >
        {label} · {year}
      </span>
    </span>
  );
}

/** 0 at today, 1 at the year of the memory. Eased, so it slows down as it arrives. */
function useTravel(reduced: boolean): number {
  const [travelled, setTravelled] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now() + 500;
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - start) / TRAVEL_MS));
      setTravelled(1 - (1 - t) ** 3);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);
  return reduced ? 1 : travelled;
}

/** The next step that keeps a family space alive: one more person to share it with. */
function InviteOne({ memory, familyName }: { memory: Memory; familyName: string }) {
  const field = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [shown, setShown] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [failed, setFailed] = useState(false);
  const error = shown ? emailError(email) : undefined;
  const onlyMe = memory.privacy === "me";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setShown(true);
    if (emailError(email)) {
      field.current?.focus();
      return;
    }
    setSending(true);
    setFailed(false);
    try {
      await inviteRelative(email.trim());
      setSentTo(email.trim());
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      aria-labelledby="invite-one"
      className="rounded-2xl bg-paper px-5 py-6 shadow-lifted ring-1 ring-line sm:px-8 sm:py-7"
    >
      <h2 id="invite-one" className="text-[1.75rem] leading-tight font-light text-forest">
        {sentTo ? "Your invitation is on its way" : "Who should see it first?"}
      </h2>
      {sentTo ? (
        <>
          <p className="mt-2 text-lg text-pretty text-ink-soft" role="status">
            We sent it to <strong className="font-medium break-words text-ink">{sentTo}</strong>.
            {onlyMe ? "" : ` They’ll find “${memory.title}” waiting when they join.`}
          </p>
          <ButtonLink href={HOME} className="mt-6 w-full">
            Go to your family
          </ButtonLink>
        </>
      ) : (
        <>
          <p className="mt-2 text-lg text-pretty text-ink-soft">
            {onlyMe
              ? `Invite one person from the ${familyName} family. Your memory stays yours until you share it.`
              : `Invite one person from the ${familyName} family to share it with.`}
          </p>
          <form noValidate onSubmit={onSubmit} className="mt-5 grid gap-4">
            <TextInput
              ref={field}
              label="Their email"
              placeholder="name@example.com"
              name="relativeEmail"
              type="email"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              value={email}
              error={error}
              readOnly={sending}
              onChange={(event) => {
                setEmail(event.target.value);
                setFailed(false);
              }}
              onBlur={() => email && setShown(true)}
            />
            <p role="alert" className="flex items-start gap-2 text-base font-medium text-danger empty:hidden">
              {failed && (
                <>
                  <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                  We couldn’t send it just now. Please try again in a moment.
                </>
              )}
            </p>
            <div className="grid gap-2 sm:flex sm:items-center sm:justify-between">
              <Button type="submit" loading={sending} className="w-full cursor-pointer sm:w-auto">
                {sending ? "Sending" : "Send invitation"}
              </Button>
              <ButtonLink href={HOME} variant="quiet" className="max-sm:min-h-tap">
                Maybe later
              </ButtonLink>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
