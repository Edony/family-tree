"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Badge, Button, useToast } from "@/components/ui";
import { BackLink } from "@/features/app-shell/back-link";
import { AskDialog } from "./ask-dialog";
import { useSentReports } from "@/features/report/sent-reports";
import { daysAgoWords, decideReport, nameOf, useAdmin, useDecisions, useReports } from "./admin-store";
import { REQUESTS } from "./admin-shell";
import { USERS } from "./admin-users";

const link = "text-forest underline decoration-gold underline-offset-4 hover:decoration-forest";

/** One reported comment or memory: what it says, who wrote it, who reported it and why, and the team's answer. */
export function ReportPage({ id }: { id: string }) {
  const report = useReports().find((one) => one.id === id);
  // A report sent from the family app is known only once the page is in the browser.
  const inBrowser = useSentReports() !== undefined;
  const { userOf, familyOf } = useAdmin();
  const decided = useDecisions().reports[id];
  const [removing, setRemoving] = useState(false);
  const toast = useToast();

  if (!report) {
    if (!inBrowser) return null;
    return (
      <>
        <BackLink href={`${REQUESTS}?tab=reports`}>Requests</BackLink>
        <h1 className="mt-4 text-4xl font-light text-forest">There is no such report</h1>
      </>
    );
  }

  const author = userOf(report.author);
  const reporter = userOf(report.reportedBy);
  const family = author && familyOf(author.family);
  const what = report.kind === "comment" ? "comment" : "memory";

  const facts = [
    {
      term: "Reported by",
      detail: (
        <Link href={`${USERS}/${report.reportedBy}`} className={link}>
          {nameOf(reporter)}
        </Link>
      ),
    },
    { term: "Family", detail: family?.name ?? "—" },
    { term: "Reported", detail: daysAgoWords(report.daysAgo) },
  ];

  return (
    <>
      <BackLink href={`${REQUESTS}?tab=reports`}>Requests</BackLink>

      <header className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Avatar name={nameOf(author)} photo={author?.photo} size="lg" decorative />
        <div className="grid gap-1">
          <p className="text-ink-soft">Reported {what}</p>
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] leading-tight font-light text-forest">
            <Link
              href={`${USERS}/${report.author}`}
              className="hover:underline hover:decoration-gold hover:underline-offset-6"
            >
              {nameOf(author)}
            </Link>
          </h1>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <section aria-labelledby="reported" className="rounded-xl bg-paper p-6 ring-1 ring-line">
          <h2 id="reported" className="text-2xl text-ink">
            {report.kind === "comment" ? "The comment" : "The memory"}
          </h2>
          <p className="mt-4 font-display text-2xl text-pretty text-ink">“{report.excerpt}”</p>
          <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-sm text-ink-soft">Why it was reported</dt>
              <dd className="text-lg text-ink">{report.reason}</dd>
              {report.note && <dd className="mt-1 text-ink-soft">“{report.note}”</dd>}
            </div>
            {facts.map(({ term, detail }) => (
              <div key={term}>
                <dt className="text-sm text-ink-soft">{term}</dt>
                <dd className="text-ink">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <aside aria-labelledby="answer" className="grid gap-5 rounded-xl bg-paper p-6 ring-1 ring-line">
          <h2 id="answer" className="text-2xl text-ink">
            Your answer
          </h2>
          {decided ? (
            <>
              <Badge tone={decided === "removed" ? "danger" : "sage"} className="justify-self-start">
                {decided === "removed" ? "Removed" : "Kept"}
              </Badge>
              <p className="text-ink">
                {decided === "removed"
                  ? `The ${what} was taken off for everyone in the family.`
                  : `The ${what} stays as it is.`}
              </p>
            </>
          ) : (
            <>
              <ul className="grid gap-2.5 text-ink">
                <li>
                  <span className="font-medium">Keep it:</span> nothing changes, and the report closes.
                </li>
                <li>
                  <span className="font-medium">Remove it:</span> it is taken off for everyone in the family.
                </li>
              </ul>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="outline"
                  onClick={() => {
                    decideReport(report, "kept", nameOf(author));
                    toast({ tone: "success", message: `The ${what} stays. The report is closed.` });
                  }}
                >
                  Keep it
                </Button>
                <Button variant="danger" onClick={() => setRemoving(true)}>
                  Remove it
                </Button>
              </div>
            </>
          )}
        </aside>
      </div>

      {removing && (
        <AskDialog
          title={`Remove this ${what}?`}
          description={`It is taken off for everyone in the family. ${author?.firstName ?? "Its author"} is told why, and ${reporter?.firstName ?? "the person who reported it"} that it was removed.`}
          action="Remove"
          danger
          done={`The ${what} is removed.`}
          act={() => decideReport(report, "removed", nameOf(author))}
          onClose={() => setRemoving(false)}
        />
      )}
    </>
  );
}
