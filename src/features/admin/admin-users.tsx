"use client";

import { House, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, Badge, SearchBox } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import { plain } from "@/lib/plain";
import { FilterButton } from "@/features/vault/filter-button";
import { ADMIN, AdminTitle } from "./admin-shell";
import { nameOf, useAdmin, type UserStatus } from "./admin-store";
import { ClearFilters, Pager, SortHeader, td, th, tr, usePages, useRowOpen, useSort } from "./sortable";
import { UserActions } from "./admin-user";

export const USERS = `${ADMIN}/users`;

export function UserStatusBadge({ status }: { status: UserStatus }) {
  if (status === "suspended") return <Badge tone="danger">Suspended</Badge>;
  if (status === "remembered") return <Badge tone="gold">In loving memory</Badge>;
  return <Badge tone="sage">Active</Badge>;
}

const statuses = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
  { value: "remembered", label: "In loving memory" },
];

/** Everyone with an account: found by name or email, and narrowed by status or family, with the app’s own filters. */
export function AdminUsers() {
  const { users, families, familyOf } = useAdmin();
  const familyChoices = [
    { value: "all", label: "All families" },
    ...families.map((family) => ({ value: family.id, label: family.name })),
    { value: "", label: "No family" },
  ];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [family, setFamily] = useState("all");
  const filtering = status !== "all" || family !== "all";
  const words = plain(query.trim());
  const shown = users.filter(
    (user) =>
      (status === "all" || user.status === status) &&
      (family === "all" || user.family === family) &&
      (!words || plain(`${nameOf(user)} ${user.email}`).includes(words)),
  );
  const open = useRowOpen();
  const { sorted, sort, choose } = useSort(
    shown,
    {
      name: (user) => nameOf(user),
      family: (user) => familyOf(user.family)?.name ?? "",
      joined: (user) => Date.parse(user.joinedOn),
    },
    "joined",
  );
  const { shown: onPage, pager } = usePages(sorted, 10, [query, status, family, sort.key, sort.ascending].join("|"));

  return (
    <>
      <AdminTitle>Users</AdminTitle>

      <div className="mt-8 flex flex-wrap items-center gap-2.5">
        <SearchBox label="Search by name or email" value={query} onChange={setQuery} className="flex-1 basis-72" />
        {filtering && (
          <ClearFilters
            onClear={() => {
              setStatus("all");
              setFamily("all");
            }}
          />
        )}
        <FilterButton label="Status" icon={UserRound} options={statuses} value={status} onChange={setStatus} />
        <FilterButton label="Family" icon={House} options={familyChoices} value={family} onChange={setFamily} />
      </div>

      <div className="mt-5 relative overflow-x-auto rounded-xl bg-paper ring-1 ring-line">
        <table className="w-full min-w-[40rem]">
          <thead className="border-b border-line">
            <tr>
              <SortHeader column="name" sort={sort} onSort={choose}>
                Name
              </SortHeader>
              <SortHeader column="family" sort={sort} onSort={choose}>
                Family
              </SortHeader>
              <SortHeader column="joined" sort={sort} onSort={choose} className="max-xl:hidden">
                Joined
              </SortHeader>
              {/* Status is chosen with the filter above, not put in order. */}
              <th scope="col" className={th}>
                Status
              </th>
              <th scope="col" className="w-14">
                <span className="sr-only">What to do</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {onPage.map((user) => (
              <tr key={user.id} onClick={open(`${USERS}/${user.id}`)} className={tr}>
                <td className={td}>
                  <Link
                    href={`${USERS}/${user.id}`}
                    className="flex items-center gap-3 rounded-md font-medium text-ink hover:text-forest"
                  >
                    <Avatar name={nameOf(user)} photo={user.photo} size="sm" decorative />
                    <span className="grid leading-tight whitespace-nowrap">
                      {nameOf(user)}
                      <span className="text-sm font-normal text-ink-soft">{user.email}</span>
                    </span>
                  </Link>
                </td>
                <td className={cn(td, "whitespace-nowrap")}>
                  {familyOf(user.family)?.name ?? <span className="text-ink-soft">No family</span>}
                  {familyOf(user.family)?.founder === user.id && <span className="text-ink-soft"> · Founder</span>}
                </td>
                <td className={cn(td, "whitespace-nowrap text-ink-soft lining-nums max-xl:hidden")}>
                  {formatShortDate(user.joinedOn)}
                </td>
                <td className={td}>
                  <UserStatusBadge status={user.status} />
                </td>
                <td className="py-2 pr-3">
                  <UserActions user={user} inRow />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="px-4 py-10 text-center text-ink-soft">
            {words ? `No one matches “${query.trim()}”.` : "No one here."}
          </p>
        )}
        <Pager {...pager} noun="people" />
      </div>
    </>
  );
}
