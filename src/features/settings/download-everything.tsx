"use client";

import { CircleCheck, FolderDown, Hourglass } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui";
import { family } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import { todayHere } from "@/features/members/members-data";
import { downloadZip } from "./family-copy";
import { Section } from "./section";
import { askForDownload, useSave, useSettings } from "./settings-store";

/** While there is no back end: the copy is ready a few seconds after it is asked for, not a day. */
const READY_AFTER = 4000;
/** How long the link to the copy works */
const LINK_DAYS = 7;

const photos = family.memories.reduce((sum, memory) => sum + (memory.photo ? 1 : 0) + (memory.photos?.length ?? 0), 0);
const videos = family.memories.filter((memory) => memory.video).length;

const counts = [
  { term: "Memories", detail: family.memories.length },
  { term: "Photos", detail: photos },
  { term: "Videos", detail: videos },
];

/**
 * A copy of every memory the member can see, to keep on their own computer: the family's, their own private ones,
 * and the letters they wrote. It takes a while to put together, so it is asked for, and the link comes by email.
 */
export function DownloadEverything() {
  const { email, download } = useSettings();
  const { busy, save } = useSave();
  const [ready, setReady] = useState(false);
  const [making, setMaking] = useState(false);

  async function make() {
    setMaking(true);
    try {
      await downloadZip();
    } finally {
      setMaking(false);
    }
  }

  useEffect(() => {
    if (!download) return;
    const wait = setTimeout(() => setReady(true), Math.max(0, download + READY_AFTER - Date.now()));
    return () => clearTimeout(wait);
  }, [download]);

  return (
    <Section
      id="download"
      title="Download everything"
      text="A copy of every memory you can see, to keep on your own computer."
    >
      <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line">
        {counts.map(({ term, detail }) => (
          <div key={term} className="bg-ivory px-4 py-3">
            <dt className="text-sm text-ink-soft">{term}</dt>
            <dd className="font-display text-2xl text-ink lining-nums">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-pretty text-ink-soft">
        Every photo and video at full size, in a folder for each memory, with a page that opens them all.
      </p>

      {!download ? (
        <Button
          loading={busy}
          onClick={() => save(askForDownload, "We’re getting your copy ready.")}
          className="mt-6 flex! w-full sm:ml-auto sm:w-fit"
        >
          Prepare my download
        </Button>
      ) : ready ? (
        <Status
          ready
          title="Your copy is ready"
          text={`The link works until ${formatShortDate(todayHere(new Date(download + LINK_DAYS * 864e5)))}.`}
        >
          <Button icon={<FolderDown aria-hidden="true" />} loading={making} onClick={make} className="max-sm:w-full">
            Download ZIP
          </Button>
        </Status>
      ) : (
        <Status
          title="Getting your copy ready"
          text={
            <>
              We’ll email you at <span className="font-medium text-ink">{email}</span> when it’s ready, usually within a
              day.
            </>
          }
        />
      )}
    </Section>
  );
}

/** Where the copy stands: being put together, or ready to download. */
function Status({
  ready = false,
  title,
  text,
  children,
}: {
  ready?: boolean;
  title: string;
  text: ReactNode;
  children?: ReactNode;
}) {
  const Icon = ready ? CircleCheck : Hourglass;
  return (
    <div
      role="status"
      className={cn(
        "mt-6 flex flex-wrap items-center gap-4 rounded-xl p-4 sm:p-5",
        ready ? "bg-sage-light/60" : "bg-linen",
      )}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-paper text-forest">
        <Icon aria-hidden="true" className="size-5.5" strokeWidth={1.75} />
      </span>
      <span className="grid min-w-0 flex-1 basis-56 leading-snug">
        <span className="font-medium text-ink">{title}</span>
        <span className="text-sm text-pretty text-ink-soft">{text}</span>
      </span>
      {children}
    </div>
  );
}
