"use client";

import { MessageCircleQuestion } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Modal, TextArea, useToast } from "@/components/ui";
import { currentPersonId, family } from "@/data/mock-family";
import { withAccount } from "@/data/mock-members";
import type { Person } from "@/data/types";
import { PeoplePicker } from "@/features/memory-editor/details-fields";
import { useMembersStore } from "@/features/members/members-store";

/** Who can be asked: members with an account of their own, still here, the member aside. */
export function useAskable(): Person[] {
  const { removed } = useMembersStore();
  return family.people.filter(
    (person) =>
      withAccount.includes(person.id) &&
      !person.deathDate &&
      person.id !== currentPersonId &&
      !removed.includes(person.id),
  );
}

const together = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** "her", "his", or "their" for several people or when it isn't known */
const whose = (people: Person[]) => {
  const gender = people.length === 1 ? people[0].gender : undefined;
  return gender === "female" ? "her" : gender === "male" ? "his" : "their";
};

/**
 * Ask someone in the family a question, to answer with a memory. They find it in their notifications, and a tap
 * opens Add memory with the question as the title and the voice ready to record, so the oldest can answer by talking.
 * From Home it starts with the question of the day and a choice of who to ask; from someone's profile or card it goes
 * to them, and the question is the member's own.
 */
export function AskDialog({
  open,
  onClose,
  question = "",
  to,
}: {
  open: boolean;
  onClose: () => void;
  question?: string;
  /** Already chosen: the person whose profile or card it was opened from */
  to?: Person;
}) {
  const askable = useAskable();
  const [words, setWords] = useState(question);
  const [chosen, setChosen] = useState(to ? [to.id] : []);
  const toast = useToast();
  const asked = askable.filter((person) => chosen.includes(person.id));
  const ready = words.trim() !== "" && asked.length > 0;

  /** Sent or cancelled. Closed with the X or Escape, what was written waits here until the next time. */
  function finish() {
    setWords(question);
    setChosen(to ? [to.id] : []);
    onClose();
  }

  function send(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    finish();
    toast({
      tone: "success",
      message: `Your question is on its way. ${together(asked.map((person) => person.firstName))} will find it in ${whose(asked)} notifications.`,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={to ? `Ask ${to.firstName}` : "Ask someone"}
      description={`${to ? to.firstName : "They"} can answer in ${to ? whose([to]) : "their"} own voice, or in a few words.`}
      actions={
        <>
          <Button variant="outline" onClick={finish}>
            Cancel
          </Button>
          <Button type="submit" form="ask-form" disabled={!ready}>
            Send the question
          </Button>
        </>
      }
    >
      <form id="ask-form" noValidate onSubmit={send} className="grid gap-6">
        <TextArea
          label="Your question"
          rows={2}
          maxLength={120}
          placeholder="For example, how did you meet?"
          value={words}
          onChange={(event) => setWords(event.target.value)}
        />
        {!to && (
          <PeoplePicker label="Who would you like to ask?" people={askable} chosen={chosen} onChange={setChosen} />
        )}
      </form>
    </Modal>
  );
}

/** The button that opens Ask: on Home with the question of the day, on a profile already aimed at them. */
export function AskSomeone({ question, to, className }: { question?: string; to?: Person; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        icon={to ? <MessageCircleQuestion aria-hidden="true" /> : undefined}
        className={className}
        onClick={() => setOpen(true)}
      >
        {to ? `Ask ${to.firstName} a question` : "Ask someone"}
      </Button>
      {/* A fresh form for each day's question. */}
      <AskDialog key={question} open={open} onClose={() => setOpen(false)} question={question} to={to} />
    </>
  );
}
