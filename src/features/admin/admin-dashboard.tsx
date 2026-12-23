"use client";

import { ChevronRight, Flag, Hourglass } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { memoriesByMonth, memoriesBySight, storageLimit } from "@/data/mock-admin";
import { formatShortDate } from "@/lib/dates";
import { ADMIN, AdminTitle, REQUESTS } from "./admin-shell";
import { nameOf, useAdmin, useRules, useToday, useWaiting } from "./admin-store";
import { BarList, ColumnChart, LineChart, type Point } from "./charts";

const gb = (value: number) => (value >= 1000 ? `${Number((value / 1024).toFixed(2))} TB` : `${Math.round(value)} GB`);
const exact = (value: number) => `${value.toLocaleString("en-GB", { maximumFractionDigits: 1 })} GB`;
const number = (value: number) => value.toLocaleString("en-GB");

const monthName = (month: string, style: "short" | "long") =>
  new Date(`${month}-01T00:00:00Z`).toLocaleString("en-GB", { month: style, timeZone: "UTC" });

/** The platform at a glance: how big it is, how it grows, what waits for an answer, and where the space goes. */
export function AdminDashboard() {
  const { users, families: adminFamilies, userOf } = useAdmin();
  const waiting = useWaiting();
  const days = useRules().waitingDays;
  const today = useToday();
  const thisMonth = today === null ? null : new Date(today).toISOString().slice(0, 7);
  const year = memoriesByMonth[0]?.month.slice(0, 4) ?? "";

  const members = users.filter((user) => user.status !== "remembered");
  const memories = adminFamilies.reduce((sum, family) => sum + family.memories, 0);
  const storage = adminFamilies.reduce((sum, family) => sum + family.storage, 0);
  const used = Math.max(1, Math.round((storage / storageLimit) * 100));
  const thisYear = memoriesByMonth.reduce((sum, month) => sum + month.count, 0);
  const latest = memoriesByMonth.at(-1);
  const comeIn = members.filter((user) => user.lastSeen <= 7).length;

  const added: Point[] = memoriesByMonth.map(({ month, count }) => ({
    short: monthName(month, "short"),
    full: `${monthName(month, "long")} ${month.slice(0, 4)}`,
    value: count,
    partial: month === thisMonth,
  }));
  const grown: Point[] = memoriesByMonth.map(({ month }) => ({
    short: monthName(month, "short"),
    full: `${monthName(month, "long")} ${month.slice(0, 4)}`,
    value: members.filter((user) => user.joinedOn.slice(0, 7) <= month).length,
  }));

  const kpis = [
    {
      label: "Families",
      value: number(adminFamilies.length),
      more: `${adminFamilies.filter((family) => family.createdOn.startsWith(year)).length} new in ${year}`,
    },
    {
      label: "Members",
      value: number(members.length),
      more: `${members.filter((user) => user.joinedOn.startsWith(year)).length} new in ${year}`,
    },
    {
      label: "Memories",
      value: number(memories),
      more: latest ? `${latest.count} in ${monthName(latest.month, "long")}` : undefined,
    },
    { label: "Storage", value: gb(storage), more: `${used}% of ${gb(storageLimit)}`, meter: used },
  ];

  const attention = [
    { href: REQUESTS, Icon: Hourglass, count: waiting.ready, text: "Reveals to confirm" },
    { href: REQUESTS, Icon: Hourglass, count: waiting.waiting, text: `Reveals in the ${days} days` },
    { href: `${REQUESTS}?tab=reports`, Icon: Flag, count: waiting.reports, text: "Reports to look at" },
  ].filter((item) => item.count > 0);

  const newest = [...adminFamilies].sort((a, b) => b.createdOn.localeCompare(a.createdOn)).slice(0, 4);

  return (
    <>
      <AdminTitle>Dashboard</AdminTitle>

      <dl className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map(({ label, value, more, meter }) => (
          <div key={label} className="rounded-xl bg-paper px-4 py-3.5 ring-1 ring-line">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="mt-0.5 font-display text-2xl leading-tight text-ink lining-nums">{value}</dd>
            <dd className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-ink-soft lining-nums">
              {meter !== undefined && (
                <span
                  role="meter"
                  aria-label="Storage used"
                  aria-valuenow={meter}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="block h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-linen max-sm:w-8"
                >
                  <span className="block h-full rounded-full bg-forest" style={{ width: `${meter}%` }} />
                </span>
              )}
              <span className="whitespace-nowrap">{more}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <ColumnChart title="Memories added" aside={`${number(thisYear)} in ${year}`} points={added} unit="memories" />
        </div>
        <Card title="Needs attention">
          {attention.length ? (
            <ul className="-mx-2 mt-3 grid gap-0.5">
              {attention.map(({ href, Icon, count, text }) => (
                <li key={text}>
                  <Link
                    href={href}
                    className="flex min-h-14 items-center gap-3 rounded-lg px-2 transition-colors hover:bg-linen"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sage-light text-forest">
                      <Icon aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
                    </span>
                    <span className="flex-1 leading-snug text-ink">{text}</span>
                    <span className="grid min-w-6 place-items-center rounded-full bg-linen px-1.5 text-sm leading-6 font-semibold text-ink lining-nums">
                      {count}
                    </span>
                    <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-walnut" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-ink-soft">Nothing waits for an answer.</p>
          )}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <LineChart title="Members" aside={`${comeIn} came in this week`} points={grown} unit="members" />
        <BarList
          title="Who can see the memories"
          aside={`${number(memories)} memories`}
          rows={memoriesBySight.map(({ sight, count }) => ({
            key: sight,
            name: sight,
            value: count,
            words: `${number(count)} · ${Math.round((count / memories) * 100)}%`,
          }))}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <BarList
          title="Storage by family"
          aside={`${gb(storage)} in all`}
          tone="gold"
          rows={[...adminFamilies]
            .sort((a, b) => b.storage - a.storage)
            .map((family) => ({
              key: family.id,
              name: (
                <Link href={`${ADMIN}/families/${family.id}`} className="hover:text-forest">
                  {family.name}
                </Link>
              ),
              value: family.storage,
              words: exact(family.storage),
            }))}
        />
        <Card title="Newest families">
          <ul className="-mx-2 mt-3 grid gap-0.5">
            {newest.map((family) => (
              <li key={family.id}>
                <Link
                  href={`${ADMIN}/families/${family.id}`}
                  className="flex min-h-14 items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-linen"
                >
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-md">
                    <Image src={family.cover} alt="" fill sizes="80px" className="object-cover" />
                  </span>
                  <span className="grid min-w-0 flex-1 leading-snug">
                    <span className="truncate text-ink">{family.name}</span>
                    <span className="truncate text-sm text-ink-soft">{nameOf(userOf(family.founder))}</span>
                  </span>
                  <span className="text-sm text-ink-soft lining-nums">{formatShortDate(family.createdOn)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-paper p-5 ring-1 ring-line">
      <h2 className="text-xl text-ink">{title}</h2>
      {children}
    </section>
  );
}
