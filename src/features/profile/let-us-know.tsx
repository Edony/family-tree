"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Button, Modal, TextArea, useToast } from "@/components/ui";
import { WAITING_DAYS } from "@/data/mock-admin";
import { aMoment } from "@/lib/a-moment";

/*
 * For a trusted contact, on the profile of the member who chose them: the one way to tell us that member has passed
 * away. While there is no back end, what they sent is kept in this browser tab.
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
      <p className="border-t border-line pt-5 text-[0.9375rem] text-ink-soft">
        You let us know about {firstName}. We’re looking into it with care.
      </p>
    );
  }

  return (
    <div className="border-t border-line pt-5">
      <p className="text-[0.9375rem] text-ink-soft">{firstName} chose you as their trusted contact.</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-1 min-h-tap cursor-pointer text-left text-[0.9375rem] text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
      >
        Let us know if {firstName} has passed away
      </button>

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
            <Button type="submit" form="let-us-know" loading={busy}>
              Let us know
            </Button>
          </>
        }
      >
        <form id="let-us-know" onSubmit={send}>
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
    </div>
  );
}
