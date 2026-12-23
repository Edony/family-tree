"use client";

import { FileText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, Button, Checkbox, Modal, TextArea, useToast } from "@/components/ui";
import type { RevealRequest } from "@/data/mock-admin";
import { cn } from "@/lib/cn";
import { BackLink } from "@/features/app-shell/back-link";
import {
  dayFrom,
  daysAgoWords,
  decideReveal,
  nameOf,
  useAdmin,
  useDecisions,
  useReveals,
  useToday,
} from "./admin-store";
import { REQUESTS } from "./admin-shell";
import { FAMILIES } from "./admin-families";
import { USERS } from "./admin-users";
import { RevealBadge, WaitingBar } from "./reveal-status";
import { aMoment } from "@/lib/a-moment";

const link = "text-forest underline decoration-gold underline-offset-4 hover:decoration-forest";

/**
 * One Reveal After Passing request: what was reported and by whom, where the waiting days stand, and what would happen.
 * Confirming takes a second step, and is possible only once the waiting days have passed.
 */
export function RevealRequestPage({ id }: { id: string }) {
  const request = useReveals().find((one) => one.id === id);
  const { userOf, familyOf, rules } = useAdmin();
  const days = rules.waitingDays;
  const decided = useDecisions().reveals[id];
  const today = useToday();
  const [asking, setAsking] = useState<"confirm" | "reject" | null>(null);
  const [round, setRound] = useState(0);

  if (!request) {
    return (
      <>
        <BackLink href={REQUESTS}>Requests</BackLink>
        <h1 className="mt-4 text-4xl font-light text-forest">There is no such request</h1>
      </>
    );
  }

  const member = userOf(request.member);
  const by = userOf(request.reportedBy);
  const family = member && familyOf(member.family);
  const { status } = request;
  const ask = (what: "confirm" | "reject") => {
    setRound((now) => now + 1);
    setAsking(what);
  };
  const when = (days: number) => (today === null ? "" : dayFrom(today, days));

  const timeline = [
    { text: `${by?.firstName ?? "Their trusted contact"} let us know`, on: when(-request.daysAgo), done: true },
    { text: `${member?.firstName} was told, by email and in the app`, on: when(-request.daysAgo), done: true },
    {
      text: `The ${days} days end`,
      on: when(days - request.daysAgo),
      done: request.daysAgo >= days,
    },
  ];

  return (
    <>
      <BackLink href={REQUESTS}>Requests</BackLink>

      <header className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Avatar name={nameOf(member)} photo={member?.photo} size="lg" decorative />
        <div className="grid gap-1">
          <p className="text-ink-soft">Reveal After Passing</p>
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight font-light text-forest">{nameOf(member)}</h1>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="grid gap-8">
          <section aria-labelledby="report" className="rounded-xl bg-paper p-6 ring-1 ring-line">
            <h2 id="report" className="text-2xl text-ink">
              The report
            </h2>
            <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-ink-soft">Member</dt>
                <dd className="text-ink">
                  <Link href={`${USERS}/${request.member}`} className={link}>
                    {nameOf(member)}
                  </Link>
                  {family && <span className="text-ink-soft">, {family.name}</span>}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">Reported by</dt>
                <dd className="text-ink">
                  <Link href={`${USERS}/${request.reportedBy}`} className={link}>
                    {nameOf(by)}
                  </Link>
                  <span className="text-ink-soft">, {request.relation.toLowerCase()}, a trusted contact</span>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">Reported</dt>
                <dd className="text-ink">
                  {daysAgoWords(request.daysAgo)}
                  {today !== null && <span className="text-ink-soft lining-nums">, {when(-request.daysAgo)}</span>}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">Document</dt>
                <dd className="text-ink">
                  {request.document ? (
                    <span className="inline-flex items-center gap-2 break-all">
                      <FileText aria-hidden="true" className="size-5 shrink-0 text-walnut" />
                      {request.document}
                    </span>
                  ) : (
                    <span className="text-ink-soft">None sent</span>
                  )}
                </dd>
              </div>
              {request.note && (
                <div className="sm:col-span-2">
                  <dt className="text-sm text-ink-soft">Their note</dt>
                  <dd className="mt-1 font-display text-xl text-pretty text-ink">“{request.note}”</dd>
                </div>
              )}
            </dl>
          </section>

          {(status === "waiting" || status === "ready") && (
            <section aria-labelledby="if-confirmed" className="rounded-xl bg-linen/60 p-6 ring-1 ring-gold/30">
              <h2 id="if-confirmed" className="text-2xl text-ink">
                If it is confirmed
              </h2>
              <ul className="mt-4 grid gap-2.5 text-ink">
                <li className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-walnut" />
                  <span>
                    <span className="lining-nums">{request.sealed}</span> sealed{" "}
                    {request.sealed === 1 ? "memory is" : "memories are"} given to{" "}
                    <span className="lining-nums">{request.recipients}</span>{" "}
                    {request.recipients === 1 ? "person" : "people"}, as {member?.firstName} chose.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-walnut" />
                  {member?.firstName}’s account is kept In loving memory.
                </li>
              </ul>
              <p className="mt-4 text-sm text-ink-soft">The admin area never shows what the memories hold.</p>
            </section>
          )}
        </div>

        <aside aria-labelledby="decision" className="grid gap-6 rounded-xl bg-paper p-6 ring-1 ring-line">
          <h2 id="decision" className="text-2xl text-ink">
            The {days} days
          </h2>
          {status === "waiting" ? <WaitingBar daysAgo={request.daysAgo} wide /> : <RevealBadge status={status} />}

          <ol className="grid gap-3">
            {timeline.map((step) => (
              <li key={step.text} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 size-3 shrink-0 rounded-full border-2",
                    step.done ? "border-forest bg-forest" : "border-line-strong bg-paper",
                  )}
                />
                <span className="grid leading-snug">
                  <span className="text-ink">{step.text}</span>
                  <span className="text-sm text-ink-soft lining-nums">{step.on}</span>
                </span>
              </li>
            ))}
          </ol>

          {status === "still-here" && (
            <p className="text-ink">
              {member?.firstName} answered that they are still here, so the request closed and nothing was opened.
            </p>
          )}
          {decided?.outcome === "rejected" && (
            <p className="text-ink">
              Nothing was opened. <span className="text-ink-soft">Reason: {decided.reason}</span>
            </p>
          )}
          {decided?.outcome === "confirmed" && (
            <p className="text-ink">
              The sealed memories were given to the people {member?.firstName} chose.
              {family?.founder === request.member && (
                <>
                  {" "}
                  <Link href={`${FAMILIES}/${family.id}`} className={link}>
                    {family.name} need a new Founder
                  </Link>
                  .
                </>
              )}
            </p>
          )}

          {(status === "waiting" || status === "ready") && (
            <div className="flex flex-wrap gap-2.5">
              <Button variant="outline" onClick={() => ask("reject")}>
                Reject
              </Button>
              <Button disabled={status !== "ready"} onClick={() => ask("confirm")}>
                Confirm
              </Button>
            </div>
          )}
        </aside>
      </div>

      {asking === "confirm" && (
        <ConfirmDialog
          key={round}
          request={request}
          days={days}
          member={nameOf(member)}
          firstName={member?.firstName ?? "They"}
          by={nameOf(by)}
          sealed={request.sealed}
          recipients={request.recipients}
          onClose={() => setAsking(null)}
        />
      )}
      {asking === "reject" && (
        <RejectDialog
          key={round}
          request={request}
          member={nameOf(member)}
          by={by?.firstName ?? "The trusted contact"}
          onClose={() => setAsking(null)}
        />
      )}
    </>
  );
}

/** The second step: the summary once more, and a box to tick, before anything is opened. */
function ConfirmDialog({
  request,
  days,
  member,
  firstName,
  by,
  sealed,
  recipients,
  onClose,
}: {
  request: RevealRequest;
  days: number;
  member: string;
  firstName: string;
  by: string;
  sealed: number;
  recipients: number;
  onClose: () => void;
}) {
  const [sure, setSure] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function confirm() {
    if (!sure) {
      setProblem("Tick the box first.");
      return;
    }
    setBusy(true);
    await aMoment();
    decideReveal(request, member, { outcome: "confirmed" });
    toast({ tone: "success", message: `Confirmed. ${firstName}’s memories are on their way.` });
    onClose();
  }

  const lines = [
    `${member} has passed away, as ${by} let us know.`,
    `The ${days} days have passed, and ${firstName} did not answer that they are still here.`,
    `${sealed} sealed ${sealed === 1 ? "memory is" : "memories are"} given to ${recipients} ${recipients === 1 ? "person" : "people"}. This can’t be undone.`,
  ];

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title={`Confirm the passing of ${member}?`}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button loading={busy} onClick={confirm}>
            Confirm and release the memories
          </Button>
        </>
      }
    >
      <ul className="grid gap-3">
        {lines.map((line) => (
          <li key={line} className="flex items-start gap-3 text-ink">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-walnut" />
            {line}
          </li>
        ))}
      </ul>
      <Checkbox
        label="I have checked this report and the document"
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

function RejectDialog({
  request,
  member,
  by,
  onClose,
}: {
  request: RevealRequest;
  member: string;
  by: string;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function reject() {
    if (!reason.trim()) {
      setProblem("Say why, so we can tell them.");
      return;
    }
    setBusy(true);
    await aMoment();
    decideReveal(request, member, { outcome: "rejected", reason: reason.trim() });
    toast({ tone: "success", message: "Rejected. Nothing was opened." });
    onClose();
  }

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title="Reject this request?"
      description={`Nothing is opened. ${by} is told, with the reason you give.`}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" loading={busy} onClick={reject}>
            Reject request
          </Button>
        </>
      }
    >
      <TextArea
        label="Reason"
        rows={3}
        placeholder="e.g. The document doesn’t match the member’s name"
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
          setProblem(undefined);
        }}
        error={problem}
      />
    </Modal>
  );
}
