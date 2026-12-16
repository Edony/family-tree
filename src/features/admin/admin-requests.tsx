"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, type ReactNode } from "react";
import { Avatar, Badge, Tabs } from "@/components/ui";
import type { ContentReport } from "@/data/mock-admin";
import { cn } from "@/lib/cn";
import { AdminTitle, REQUESTS } from "./admin-shell";
import { daysAgoWords, nameOf, useAdmin, useDecisions, useReports, useReveals, useWaiting } from "./admin-store";
import { RevealBadge } from "./reveal-status";

const tabs = ["reveal", "reports"] as const;

/** Reveal After Passing requests and reported content, each in its own tab. Support questions come by email. */
export function AdminRequests() {
  const asked = useSearchParams().get("tab");
  const waiting = useWaiting();
  return (
    <>
      <AdminTitle>Requests</AdminTitle>
      <Tabs
        key={asked}
        label="What to look at"
        className="mt-6"
        initial={tabs.find((tab) => tab === asked) ?? "reveal"}
        tabs={[
          { id: "reveal", label: "Reveal After Passing", count: waiting.ready + waiting.waiting, content: <Reveals /> },
          { id: "reports", label: "Reports", count: waiting.reports, content: <Reports /> },
        ]}
      />
    </>
  );
}

const list = "grid gap-0.5 rounded-xl bg-paper p-1.5 ring-1 ring-line";

/** Open requests first, then the ones already settled. With nothing open, it says so. */
function Groups({ open, closed, none }: { open: ReactNode[]; closed: ReactNode[]; none: string }) {
  const id = useId();
  return (
    <div className="grid gap-8">
      {open.length ? (
        <ul className={list}>{open}</ul>
      ) : (
        <p className="rounded-xl border-2 border-dashed border-line px-6 py-8 text-center text-ink-soft">{none}</p>
      )}
      {closed.length > 0 && (
        <section aria-labelledby={id}>
          <h2 id={id} className="text-xl text-ink">
            Closed
          </h2>
          <ul className={cn(list, "mt-3")}>{closed}</ul>
        </section>
      )}
    </div>
  );
}

function Reveals() {
  const reveals = useReveals();
  const { userOf, familyOf, rules } = useAdmin();
  const row = (request: (typeof reveals)[number]) => {
    const member = userOf(request.member);
    return (
      <li key={request.id}>
        <Link
          href={`${REQUESTS}/${request.id}`}
          className="list-row flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-linen"
        >
          <Avatar name={nameOf(member)} photo={member?.photo} size="sm" decorative />
          <span className="grid min-w-0 flex-1 leading-snug">
            <span className="truncate font-medium text-ink">{nameOf(member)}</span>
            <span className="truncate text-sm text-ink-soft">
              {member && familyOf(member.family)?.name} · {daysAgoWords(request.daysAgo).toLowerCase()}
            </span>
          </span>
          {request.status === "waiting" ? (
            <Badge className="lining-nums">{`Day ${Math.min(request.daysAgo + 1, rules.waitingDays)} of ${rules.waitingDays}`}</Badge>
          ) : (
            <RevealBadge status={request.status} />
          )}
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
        </Link>
      </li>
    );
  };
  const open = reveals.filter((request) => request.status === "ready" || request.status === "waiting");
  const closed = reveals.filter((request) => !open.includes(request));
  return <Groups open={open.map(row)} closed={closed.map(row)} none="No request waits for an answer." />;
}

function Reports() {
  const { reports } = useDecisions();
  const all = useReports();
  const { userOf, familyOf } = useAdmin();

  const row = (report: ContentReport) => {
    const decided = reports[report.id];
    const author = userOf(report.author);
    return (
      <li key={report.id}>
        <Link
          href={`${REQUESTS}/${report.id}`}
          className="list-row flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-linen"
        >
          <Avatar name={nameOf(author)} photo={author?.photo} size="sm" decorative />
          <span className="grid min-w-0 flex-1 leading-snug">
            <span className="truncate font-medium text-ink">
              {nameOf(author)}’s {report.kind}
            </span>
            <span className="truncate text-sm text-ink-soft">
              {author && familyOf(author.family)?.name} · {daysAgoWords(report.daysAgo).toLowerCase()}
            </span>
          </span>
          {decided && (
            <Badge tone={decided === "removed" ? "danger" : "sage"}>{decided === "removed" ? "Removed" : "Kept"}</Badge>
          )}
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
        </Link>
      </li>
    );
  };

  return (
    <Groups
      open={all.filter((report) => !reports[report.id]).map(row)}
      closed={all.filter((report) => reports[report.id]).map(row)}
      none="No report waits for an answer."
    />
  );
}
