"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Checkbox, Modal } from "@/components/ui";
import { useSave } from "./settings-store";

const link =
  "inline-flex min-h-tap items-center text-forest underline decoration-gold underline-offset-6 hover:decoration-forest";

const whatHappens = [
  "The memories you shared stay with the family, under your name.",
  "Your private memories, drafts and sealed letters are deleted.",
  "This can’t be undone.",
];

/** At the foot of Account settings: the rules, and leaving for good. Logging out is in the profile menu. */
export function Leaving() {
  const [asking, setAsking] = useState(false);
  const [round, setRound] = useState(0);

  return (
    <footer className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 border-t-2 border-line pt-6">
      <Link href="/privacy?from=settings" className={link}>
        Privacy policy
      </Link>
      <Link href="/terms?from=settings" className={link}>
        Terms
      </Link>
      <button
        type="button"
        onClick={() => {
          setRound((now) => now + 1);
          setAsking(true);
        }}
        className="inline-flex min-h-tap cursor-pointer items-center text-danger sm:ml-auto underline decoration-danger/40 underline-offset-6 hover:decoration-danger"
      >
        Delete my account
      </button>
      {asking && <DeleteAccount key={round} onClose={() => setAsking(false)} />}
    </footer>
  );
}

function DeleteAccount({ onClose }: { onClose: () => void }) {
  const [sure, setSure] = useState(false);
  const [problem, setProblem] = useState<string>();
  const { busy, save } = useSave();
  const router = useRouter();

  async function remove() {
    if (!sure) {
      setProblem("Tick the box first, so we know you’ve read this.");
      return;
    }
    const gone = await save(() => undefined, "Your account is deleted. Thank you for the memories you shared.");
    if (gone) router.push("/");
  }

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title="Delete your account?"
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Keep my account
          </Button>
          <Button variant="danger" loading={busy} onClick={remove}>
            Delete my account
          </Button>
        </>
      }
    >
      <ul className="grid gap-3">
        {whatHappens.map((line) => (
          <li key={line} className="flex items-start gap-3 text-ink">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-walnut" />
            {line}
          </li>
        ))}
      </ul>
      <Checkbox
        label="I understand"
        checked={sure}
        onChange={(event) => {
          setSure(event.target.checked);
          setProblem(undefined);
        }}
        error={problem}
        className="mt-5"
      />
    </Modal>
  );
}
