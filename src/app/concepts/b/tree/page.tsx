import type { Metadata } from "next";
import { Baby, Leaf, UserPlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { family, memories, tree } from "@/data/family";
import type { Person } from "@/data/family";
import { getPerson, lifeSpan, yearOf } from "@/lib/memories";
import { BAvatar, BButton, BShell } from "../_components/ui";

export const metadata: Metadata = { title: "Family tree" };

const line = "bg-b-accent/35";

export default function TreeB() {
  const leo = getPerson("leo");
  const arthur = getPerson("arthur");
  const arthurMemories = memories.filter((m) => m.peopleIds.includes(arthur.id)).length;

  return (
    <BShell active="tree">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[2.2rem] font-extrabold leading-tight tracking-tight sm:text-[2.9rem]">Family tree</h1>
          <p className="mt-1 text-b-muted">{family.name} &middot; 8 people, 3 generations</p>
        </div>
        <BButton icon={UserPlus} variant="soft" className="w-full sm:w-auto">
          Invite a family member
        </BButton>
      </div>

      {/* The tree */}
      <div className="mt-7 overflow-x-auto rounded-[1.75rem] bg-b-card px-1 py-8 shadow-b-card sm:px-6 sm:py-10">
        <div className="mx-auto min-w-[328px] max-w-3xl">
          <GenerationLabel>Grandparents</GenerationLabel>
          <Couple ids={tree.partners} />

          {/* One line down, splitting in two */}
          <div className="relative h-20">
            <span className={`absolute left-1/2 top-0 h-1/2 w-0.5 -translate-x-1/2 ${line}`} />
            <span className={`absolute left-1/4 right-1/4 top-1/2 h-0.5 ${line}`} />
            <span className={`absolute left-1/4 top-1/2 h-1/2 w-0.5 -translate-x-1/2 ${line}`} />
            <span className={`absolute right-1/4 top-1/2 h-1/2 w-0.5 translate-x-1/2 ${line}`} />
            <GenerationLabel floating>Their children</GenerationLabel>
          </div>
          <div className="grid grid-cols-2">
            {tree.children.map((child) => (
              <Couple key={child.partners.join()} ids={child.partners} />
            ))}
          </div>

          <div className="relative grid h-20 grid-cols-2">
            {tree.children.map((child) => (
              <span key={child.partners.join()} className={`mx-auto block h-full w-0.5 ${line}`} />
            ))}
            <GenerationLabel floating>Their grandchildren</GenerationLabel>
          </div>
          <div className="grid grid-cols-2">
            {tree.children.map((child) =>
              child.children.map((grandchild) => <Couple key={grandchild.partners.join()} ids={grandchild.partners} />),
            )}
          </div>
        </div>
      </div>

      {/* The two special kinds of profile */}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <ProfileCard
          person={leo}
          icon={Baby}
          label="Child profile"
          title={`${leo.firstName}, ${yearOf(family.today) - leo.born} years old`}
        >
          {leo.firstName} does not have an account. {leo.note.split(". ").slice(1).join(". ")}
        </ProfileCard>
        <ProfileCard person={arthur} icon={Leaf} label="In loving memory" title={`${arthur.fullName}, ${lifeSpan(arthur)}`}>
          {arthur.note} He is part of {arthurMemories} memories here.
        </ProfileCard>
      </div>
    </BShell>
  );
}

function GenerationLabel({ children, floating = false }: { children: ReactNode; floating?: boolean }) {
  return (
    <p
      className={`z-10 w-fit whitespace-nowrap rounded-full border-2 border-b-line bg-b-card px-4 py-1 text-[13px] font-bold uppercase tracking-[0.08em] text-b-muted ${
        floating ? "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" : "mx-auto mb-5"
      }`}
    >
      {children}
    </p>
  );
}

function Couple({ ids }: { ids: string[] }) {
  return (
    <div
      className={`mx-auto flex w-fit items-stretch gap-1 rounded-[1.5rem] p-1 sm:gap-2 sm:p-2 ${
        ids.length > 1 ? "bg-b-accent-soft" : ""
      }`}
    >
      {ids.map((id) => (
        <PersonCard key={id} person={getPerson(id)} />
      ))}
    </div>
  );
}

function PersonCard({ person }: { person: Person }) {
  return (
    <div className="flex w-[74px] flex-col items-center rounded-[1.25rem] bg-b-card px-1 py-3 text-center shadow-b-card sm:w-[150px] sm:px-3 sm:py-5">
      <BAvatar person={person} className="h-[58px] w-[58px] sm:h-[104px] sm:w-[104px]" />
      <p className="mt-2 text-[15px] font-extrabold leading-tight sm:mt-3 sm:text-[20px]">{person.firstName}</p>
      <p className="text-[12px] leading-tight text-b-muted sm:text-[15px]">{lifeSpan(person)}</p>
      {person.profile === "child" ? (
        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-b-accent-soft px-2 py-1 text-[11px] font-bold leading-none text-b-accent-deep sm:px-3 sm:text-[13px]">
          <Baby className="hidden h-4 w-4 sm:block" aria-hidden />
          Child profile
        </span>
      ) : null}
      {person.profile === "remembrance" ? (
        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-b-bg px-2 py-1 text-[11px] font-bold leading-none text-b-muted sm:px-3 sm:text-[13px]">
          <Leaf className="hidden h-4 w-4 sm:block" aria-hidden />
          In memory
        </span>
      ) : null}
    </div>
  );
}

function ProfileCard({
  person,
  icon: Icon,
  label,
  title,
  children,
}: {
  person: Person;
  icon: LucideIcon;
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-[1.75rem] bg-b-card p-6 shadow-b-card sm:p-7">
      <BAvatar person={person} className="h-16 w-16 sm:h-20 sm:w-20" />
      <div>
        <p className="inline-flex items-center gap-1.5 text-[14px] font-bold uppercase tracking-[0.08em] text-b-accent">
          <Icon className="h-4 w-4" aria-hidden />
          {label}
        </p>
        <h2 className="mt-1 text-[20px] font-extrabold leading-snug tracking-tight">{title}</h2>
        <p className="mt-2 text-[16px] leading-relaxed text-b-muted">{children}</p>
      </div>
    </div>
  );
}
