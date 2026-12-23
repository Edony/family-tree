"use client";

import { Check, ShieldCheck } from "lucide-react";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Button, Modal, TextArea, useToast } from "@/components/ui";
import { WAITING_DAYS } from "@/data/mock-admin";
import { aMoment } from "@/lib/a-moment";

/*
 * For a trusted contact: the one way to tell us that a member who chose them has passed away. It is on that member's
 * profile, and beside each of them on Family members. While there is no back end, what they sent is kept in this
 * browser tab.
 */

const KEY = "told-us";
const listeners = new Set<() => void>();

function told(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function tell(id: string) {
  sessionStorage.setItem(KEY, JSON.stringify([...told(), id]));
  listeners.forEach((listener) => listener());
}

function useTold(id: string) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => told().includes(id),
    () => false,
  );
}

/** Under the top of the profile of a member who chose the one signed in. */
export function TrustedNote({ id, firstName }: { id: string; firstName: string }) {
  const done = useTold(id);
  return (
    <section
      aria-label="Trusted contact"
      className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl bg-gold-soft/60 px-5 py-5 ring-1 ring-gold/40 sm:px-8"
    >
      <ShieldCheck aria-hidden="true" className="size-7 shrink-0 text-walnut max-sm:hidden" strokeWidth={1.75} />
      <div className="min-w-0 flex-1 max-sm:basis-full">
        <p className="text-lg font-medium text-ink">{firstName} chose you as their trusted contact</p>
        <p className="text-pretty text-ink-soft">
          {done
            ? "Thank you. We’re looking into it with care."
            : `If ${firstName} has passed away, please let us know.`}
        </p>
      </div>
      <LetUsKnow id={id} firstName={firstName} />
    </section>
  );
}

/** The button and the form it opens; once sent, a line saying so in its place. */
export function LetUsKnow({ id, firstName }: { id: string; firstName: string }) {
  const done = useTold(id);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function send(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    await aMoment();
    tell(id);
    setBusy(false);
    setOpen(false);
    toast({ tone: "success", message: "Thank you for letting us know. We’ll take it from here, with care." });
  }

  if (done) {
    return (
      <p className="flex items-center gap-2 text-forest">
        <Check aria-hidden="true" className="size-5 shrink-0" />
        You let us know
      </p>
    );
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} className="max-sm:w-full">
        Let us know<span className="sr-only"> if {firstName} has passed away</span>
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Let us know about ${firstName}`}
        description={`We’ll ask ${firstName} first, by email and in the app. If there is no answer in ${WAITING_DAYS} days, our team checks with care, and only then do the letters ${firstName} left for after their passing reach the family.`}
        actions={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Not now
            </Button>
            <Button type="submit" form={`let-us-know-${id}`} loading={busy}>
              Let us know
            </Button>
          </>
        }
      >
        <form id={`let-us-know-${id}`} onSubmit={send}>
          <TextArea
            label="A few words for our team"
            optional
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            hint="When and where, if you know. We may ask you for a death notice."
          />
        </form>
      </Modal>
    </>
  );
}
