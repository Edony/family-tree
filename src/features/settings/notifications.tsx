"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui";
import { Section, Switch } from "./section";
import { setNotices, useSave, useSettings, type Notice } from "./settings-store";

const notices: { id: Notice; label: string }[] = [
  { id: "memories", label: "New memories" },
  { id: "talk", label: "Comments and hearts" },
  { id: "invitations", label: "Invitations" },
  { id: "reveals", label: "Revealed memories" },
];

export function Notifications() {
  const saved = useSettings().notices;
  const [chosen, setChosen] = useState(saved);
  const { busy, save } = useSave();
  const changed = notices.some(({ id }) => chosen[id] !== saved[id]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await save(() => setNotices(chosen), "Your email choices are saved.");
  }

  return (
    <Section id="notifications" title="Notifications" text="What we email you about.">
      <form noValidate onSubmit={submit} className="mt-6 grid gap-7">
        <div className="divide-y divide-line border-y border-line">
          {notices.map(({ id, label }) => (
            <Switch
              key={id}
              label={label}
              on={chosen[id]}
              onChange={(on) => setChosen((now) => ({ ...now, [id]: on }))}
            />
          ))}
        </div>
        <Button type="submit" loading={busy} disabled={!changed} className="max-sm:w-full sm:justify-self-end">
          Save
        </Button>
      </form>
    </Section>
  );
}
