"use client";

import { Flag } from "lucide-react";
import { useId, useState } from "react";
import { Button, Modal, TextArea, pickState, useToast } from "@/components/ui";
import { currentPersonId, getPerson } from "@/data/mock-family";
import { aMoment } from "@/lib/a-moment";
import { cn } from "@/lib/cn";
import { sendReport, useSentReports } from "./sent-reports";

const reasons = ["Unkind or hurtful words", "Shared without my agreement", "Something else"];

interface Reported {
  kind: "comment" | "memory";
  /** The id of the comment or memory */
  about: string;
  /** The words, or the title, the team will read */
  excerpt: string;
  /** Who wrote it */
  author: string;
}

/** Whether this member has reported it already */
export function useReported(about: string): boolean {
  return Boolean(useSentReports()?.some((report) => report.about === about && report.reportedBy === currentPersonId));
}

const quiet = "inline-flex items-center gap-1.5 text-sm text-ink-soft [&_svg]:size-4 [&_svg]:shrink-0";

/** The small button beside a comment. Tall enough for a finger on a phone, without moving what is around it. */
export const quietButton = `${quiet} cursor-pointer transition-colors hover:text-danger max-sm:-my-3 max-sm:min-h-12`;

/** A quiet way to tell the team about someone else's comment. Once sent, it says so in its place. */
export function ReportButton({ className, ...reported }: Reported & { className?: string }) {
  const sent = useReported(reported.about);
  const [open, setOpen] = useState(false);

  if (sent) {
    return (
      <p className={cn(quiet, className)}>
        <Flag aria-hidden="true" />
        You reported this
      </p>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(quietButton, className)}>
        <Flag aria-hidden="true" />
        Report
      </button>
      <ReportDialog {...reported} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/**
 * Asks what is wrong with a comment or a memory, and sends it to the team only: the person who wrote it is not told
 * who reported it.
 */
export function ReportDialog({
  kind,
  about,
  excerpt,
  author,
  open,
  onClose,
}: Reported & { open: boolean; onClose: () => void }) {
  const id = useId();
  const toast = useToast();
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const name = getPerson(author)?.firstName ?? "They";

  /** Closed with the X or Escape: what was written waits here until the next time. */
  function close() {
    if (busy) return;
    setMissing(false);
    onClose();
  }

  function cancel() {
    setReason(null);
    setNote("");
    close();
  }

  async function send() {
    if (!reason) {
      setMissing(true);
      return;
    }
    setBusy(true);
    await aMoment();
    sendReport({ kind, about, excerpt, author, reportedBy: currentPersonId, reason, note: note.trim() || undefined });
    setBusy(false);
    onClose();
    toast({ tone: "success", message: "Thank you. Our team will look at it with care." });
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="What’s wrong?"
      description={`Only our team sees this. ${name} is not told who reported it.`}
      actions={
        <>
          <Button variant="outline" onClick={cancel} disabled={busy}>
            Cancel
          </Button>
          <Button loading={busy} onClick={send}>
            Send report
          </Button>
        </>
      }
    >
      <div className="grid gap-6">
        <fieldset className="grid gap-2.5" aria-describedby={missing ? `${id}-missing` : undefined}>
          <legend className="sr-only">What’s wrong</legend>
          {reasons.map((each) => (
            <label
              key={each}
              className={cn(
                "flex min-h-tap cursor-pointer items-center rounded-xl border-2 bg-paper px-4 py-2.5 font-medium text-ink transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest",
                pickState(reason === each),
              )}
            >
              <input
                type="radio"
                name={`${id}-reason`}
                value={each}
                checked={reason === each}
                onChange={() => {
                  setReason(each);
                  setMissing(false);
                }}
                className="sr-only"
              />
              {each}
            </label>
          ))}
          {missing && (
            <p id={`${id}-missing`} className="text-sm font-medium text-danger">
              Choose what’s wrong first.
            </p>
          )}
        </fieldset>
        <TextArea
          label="Anything you want to add"
          optional
          rows={3}
          maxLength={1000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </Modal>
  );
}
