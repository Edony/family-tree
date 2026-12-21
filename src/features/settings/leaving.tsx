"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Checkbox, Modal } from "@/components/ui";
import { useSave } from "./settings-store";

/** On a phone, each choice in Account settings is a button of its own. */
export const phoneRow =
  "max-lg:flex max-lg:min-h-15 max-lg:items-center max-lg:justify-between max-lg:rounded-xl max-lg:border max-lg:border-line max-lg:bg-paper max-lg:px-5 max-lg:text-lg max-lg:active:bg-linen";

const link = `${phoneRow} max-lg:text-ink lg:inline-flex lg:min-h-tap lg:items-center lg:text-forest lg:underline lg:decoration-gold lg:underline-offset-6 lg:hover:decoration-forest`;
const arrow = <ChevronRight aria-hidden="true" className="size-5 text-ink-soft lg:hidden" />;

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
    <footer className="mt-10 grid gap-2.5 border-t-2 border-line pt-6 lg:flex lg:flex-wrap lg:items-center lg:gap-x-8 lg:gap-y-2">
      <Link href="/privacy?from=settings" className={link}>
        Privacy policy
        {arrow}
      </Link>
      <Link href="/terms?from=settings" className={link}>
        Terms
        {arrow}
      </Link>
      <button
        type="button"
        onClick={() => {
          setRound((now) => now + 1);
          setAsking(true);
        }}
        className={`${phoneRow} cursor-pointer text-danger max-lg:mt-4 max-lg:border-danger/30 lg:ml-auto lg:inline-flex lg:min-h-tap lg:items-center lg:underline lg:decoration-danger/40 lg:underline-offset-6 lg:hover:decoration-danger`}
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
