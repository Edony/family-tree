"use client";

import { UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Avatar, Badge, Button, smallPill, TextInput, useToast } from "@/components/ui";
import type { PlatformRules, TeamMember } from "@/data/mock-admin";
import { Section } from "@/features/settings/section";
import { AdminTitle } from "./admin-shell";
import { inviteAdmin, ME, removeAdmin, setRules, useAdmin, useDecisions } from "./admin-store";
import { AskDialog } from "./ask-dialog";
import { aMoment } from "@/lib/a-moment";

/** The platform's rules, and the people who can open the admin area. */
export function AdminSettings() {
  const { rules } = useDecisions();
  return (
    <>
      <AdminTitle>Settings</AdminTitle>
      <div className="mt-8 grid gap-6">
        {/* Keyed on the rules, so the fields show the saved ones and not the starting ones the page was first drawn with. */}
        <Rules key={Object.values(rules).join("-")} />
        <Team />
      </div>
    </>
  );
}

/* Short labels and no hints, so the three fields stand on one line. */
const fields: { key: keyof PlatformRules; label: string; unit: string; least: number; most: number }[] = [
  { key: "waitingDays", label: "Wait after a passing (days)", unit: "days", least: 7, most: 60 },
  { key: "familyStorage", label: "Storage per family (GB)", unit: "GB", least: 5, most: 1024 },
  { key: "videoMinutes", label: "Longest video (minutes)", unit: "minutes", least: 1, most: 60 },
];

const words: Record<keyof PlatformRules, string> = {
  waitingDays: "the waiting period",
  familyStorage: "the storage for each family",
  videoMinutes: "the longest video",
};

function Rules() {
  const { rules } = useDecisions();
  const { families } = useAdmin();
  /** Storage can't go below what a family already keeps. */
  const used = Math.ceil(Math.max(0, ...families.map((family) => family.storage)));
  const [values, setValues] = useState<Record<keyof PlatformRules, string>>({
    waitingDays: String(rules.waitingDays),
    familyStorage: String(rules.familyStorage),
    videoMinutes: String(rules.videoMinutes),
  });
  const [problems, setProblems] = useState<Partial<Record<keyof PlatformRules, string>>>({});
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const changed = fields.filter(({ key }) => Number(values[key]) !== rules[key]);

  async function save(event: FormEvent) {
    event.preventDefault();
    const found = Object.fromEntries(
      fields.map(({ key, least, most, unit }) => {
        const value = Number(values[key]);
        const wrong =
          !values[key].trim() || !Number.isInteger(value) || value < least || value > most
            ? `Write a whole number from ${least} to ${most} ${unit}`
            : key === "familyStorage" && value < used
              ? `A family already keeps ${used} GB, so it can’t be less`
              : undefined;
        return [key, wrong];
      }),
    );
    setProblems(found);
    if (Object.values(found).some(Boolean) || !changed.length) return;
    setBusy(true);
    await aMoment();
    setRules(
      { ...rules, ...Object.fromEntries(changed.map(({ key }) => [key, Number(values[key])])) },
      changed.map(({ key, unit }) => `${words[key]} to ${values[key]} ${unit}`),
    );
    setBusy(false);
    toast({ tone: "success", message: "Saved. The new rules apply from now on." });
  }

  return (
    <Section id="rules" title="Rules" text="The same for every family. A change applies from now on.">
      <form noValidate onSubmit={save} className="mt-6 grid gap-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {fields.map(({ key, label, least, most }) => (
            <TextInput
              key={key}
              label={label}
              type="number"
              inputMode="numeric"
              min={least}
              max={most}
              value={values[key]}
              onChange={(event) => {
                setValues((now) => ({ ...now, [key]: event.target.value }));
                setProblems((now) => ({ ...now, [key]: undefined }));
              }}
              error={problems[key]}
            />
          ))}
        </div>
        <Button type="submit" loading={busy} disabled={!changed.length} className="max-sm:w-full sm:justify-self-end">
          Save
        </Button>
      </form>
    </Section>
  );
}

const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function Team() {
  const { team } = useAdmin();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [round, setRound] = useState(0);

  return (
    <Section
      id="team"
      title="Team"
      text="The people who can open the admin area. Everything they do is written in Activity."
    >
      <ul className="mt-6 grid gap-0.5 rounded-xl bg-ivory/60 p-1.5 ring-1 ring-line">
        {team.map((member) => (
          <li
            key={member.id}
            className="list-row all-under flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 rounded-lg px-3 py-2"
          >
            <Avatar name={member.name} photo={member.photo} size="sm" decorative />
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="text-ink">
                {member.name}
                {member.id === ME && <span className="text-ink-soft"> · You</span>}
              </span>
              <span className="truncate text-sm text-ink-soft">{member.email}</span>
            </span>
            {member.owner && <Badge tone="forest">Owner</Badge>}
            {member.invited && <Badge tone="gold">Invited</Badge>}
            {!member.owner && member.id !== ME && (
              <button
                type="button"
                className={smallPill}
                onClick={() => {
                  setRound((now) => now + 1);
                  setRemoving(member);
                }}
              >
                {member.invited ? "Cancel" : "Remove"}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-5 grid sm:justify-end">
        <Button
          variant="outline"
          icon={<UserPlus aria-hidden="true" />}
          onClick={() => {
            setRound((now) => now + 1);
            setInviting(true);
          }}
        >
          Invite to the team
        </Button>
      </div>

      {inviting && <InviteDialog key={round} team={team} onClose={() => setInviting(false)} />}
      {removing && (
        <AskDialog
          key={round}
          title={removing.invited ? `Cancel ${removing.name}’s invitation?` : `Take ${removing.name} off the team?`}
          description={
            removing.invited
              ? "The link they were sent stops working."
              : "They can no longer open the admin area. What they did stays in Activity, under their name."
          }
          action={removing.invited ? "Cancel invitation" : "Take off the team"}
          danger
          done={removing.invited ? "The invitation is cancelled." : `${removing.name} is off the team.`}
          act={() => removeAdmin(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
    </Section>
  );
}

function InviteDialog({ team, onClose }: { team: TeamMember[]; onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [problems, setProblems] = useState<{ name?: string; email?: string }>({});

  return (
    <AskDialog
      title="Invite to the team"
      description="They get an email with a link to join. They can then see every family, person and request, never what a memory holds."
      action="Send invitation"
      done={`The invitation is on its way to ${name.trim().split(" ")[0] || "them"}.`}
      check={() => {
        const mail = email.trim().toLowerCase();
        const found = {
          name: name.trim() ? undefined : "Write their name",
          email: !looksLikeEmail(mail)
            ? "Write an email such as name@example.com"
            : team.some((member) => member.email.toLowerCase() === mail)
              ? "They are on the team already"
              : undefined,
        };
        setProblems(found);
        return !found.name && !found.email;
      }}
      act={() => inviteAdmin(name.trim(), email.trim().toLowerCase())}
      onClose={onClose}
    >
      <TextInput
        label="Name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setProblems((now) => ({ ...now, name: undefined }));
        }}
        error={problems.name}
        autoComplete="off"
      />
      <TextInput
        label="Email"
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setProblems((now) => ({ ...now, email: undefined }));
        }}
        error={problems.email}
        autoComplete="off"
      />
    </AskDialog>
  );
}
