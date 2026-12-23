"use client";

import { useState, type FormEvent } from "react";
import { Button, Modal, Select, TextArea, TextInput, useToast } from "@/components/ui";
import { currentPersonId } from "@/data/mock-family";
import type { Relationship } from "@/data/types";
import { notYetSixteen, relationshipChoices, todayHere } from "./members-data";
import { sendInvite, useFamilyLook, useInvitations } from "./members-store";
import type { ProfileStart } from "./add-relative-dialog";
import { aMoment } from "@/lib/a-moment";

interface Form {
  name: string;
  email: string;
  relationship: string;
  note: string;
}

const blank: Form = { name: "", email: "", relationship: "", note: "" };

/** Asks for a relative's name, email and place in the family, with a note from the member if they like. */
export function InviteDialog({
  open,
  onClose,
  onProfileInstead,
  start,
}: {
  open: boolean;
  onClose: () => void;
  /** A child under 16 gets a profile, not an invitation */
  onProfileInstead?: (start: ProfileStart) => void;
  /** Someone whose profile the family keeps, invited to take it over */
  start?: { name: string; relationship?: Relationship };
}) {
  const fresh: Form = start ? { ...blank, name: start.name, relationship: start.relationship ?? "" } : blank;
  const [form, setForm] = useState(fresh);
  const [problems, setProblems] = useState<Partial<Form>>({});
  const [busy, setBusy] = useState(false);
  const invites = useInvitations();
  const { name: familyName } = useFamilyLook();
  const toast = useToast();

  const set = (key: keyof Form) => (value: string) => {
    setForm((now) => ({ ...now, [key]: value }));
    setProblems((now) => ({ ...now, [key]: undefined }));
  };

  /** Closed with the X or Escape: what was written waits here until the next time. */
  function close() {
    if (busy) return;
    setProblems({});
    onClose();
  }

  function cancel() {
    setForm(fresh);
    close();
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    const found: Partial<Form> = {};
    if (!form.name.trim()) found.name = "Please write their name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) found.email = "Please check the email address.";
    else if (invites.some((invite) => invite.email === email)) found.email = "They have been invited already.";
    if (!form.relationship) found.relationship = "Please choose who they are to you.";
    setProblems(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    await aMoment();
    sendInvite({
      id: `invite-${Date.now()}`,
      name: form.name.trim(),
      email,
      relationship: form.relationship as Relationship,
      note: form.note.trim() || undefined,
      sentOn: todayHere(),
      by: currentPersonId,
    });
    setBusy(false);
    const first = form.name.trim().split(" ")[0];
    setForm(fresh);
    onClose();
    toast({ tone: "success", message: `The invitation is on its way to ${first}.` });
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Invite a relative"
      description={`They’ll get a note from you and a way to join ${familyName}.`}
      actions={
        <>
          <Button variant="outline" onClick={cancel} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="invite-form" loading={busy}>
            Send the invitation
          </Button>
        </>
      }
    >
      <form id="invite-form" noValidate onSubmit={send} className="grid gap-5">
        <TextInput
          label="Their name"
          maxLength={120}
          placeholder="e.g. Margaret Clarke"
          autoComplete="off"
          value={form.name}
          onChange={(event) => set("name")(event.target.value)}
          error={problems.name}
        />
        <TextInput
          label="Their email"
          placeholder="name@example.com"
          type="email"
          autoComplete="off"
          value={form.email}
          onChange={(event) => set("email")(event.target.value)}
          error={problems.email}
        />
        <Select
          label="Who they are to you"
          options={relationshipChoices}
          value={form.relationship}
          onChange={set("relationship")}
          error={problems.relationship}
        />
        {onProfileInstead && notYetSixteen(form.relationship) && (
          <p className="-mt-2 rounded-lg bg-linen px-4 py-3 text-ink-soft">
            Children under 16 don’t have an account.{" "}
            <button
              type="button"
              onClick={() => {
                const [firstName = "", ...rest] = form.name.trim().split(" ");
                onProfileInstead({
                  firstName,
                  lastName: rest.join(" "),
                  relationship: form.relationship as Relationship,
                });
                setForm(blank);
                setProblems({});
              }}
              className="cursor-pointer font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
            >
              Add them as a relative instead
            </button>
          </p>
        )}
        <TextArea
          label="A note from you"
          placeholder="e.g. Come and see the old photos of Grandma’s garden."
          optional
          rows={3}
          value={form.note}
          onChange={(event) => set("note")(event.target.value)}
        />
      </form>
    </Modal>
  );
}
