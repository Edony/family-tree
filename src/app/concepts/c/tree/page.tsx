import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { family, memories, tree } from "@/data/family";
import type { Person } from "@/data/family";
import { getPerson, lifeSpan, yearOf } from "@/lib/memories";
import { CButton, CLabel, CShell } from "../_components/ui";

export const metadata: Metadata = { title: "Family tree" };

const line = "bg-c-accent/45";

export default function TreeC() {
  const leo = getPerson("leo");
  const arthur = getPerson("arthur");
  const arthurMemories = memories.filter((m) => m.peopleIds.includes(arthur.id)).length;

  return (
    <CShell active="tree">
      <section className="px-5 pt-28 sm:px-10 sm:pt-32">
        <CLabel>Three generations &middot; eight people</CLabel>
        <h1 className="mt-3 text-[3rem] font-light leading-[1.02] tracking-tight sm:text-[5.5rem]">{family.name}</h1>
      </section>

      {/* The tree: portraits as photographs, joined by thin lines */}
      <div className="mx-auto mt-12 max-w-4xl px-2 sm:px-10">
        <GenerationLabel>Grandparents</GenerationLabel>
        <Couple ids={tree.partners} />

        <div className="relative h-20 sm:h-24">
          <span className={`absolute left-1/2 top-0 h-1/2 w-px ${line}`} />
          <span className={`absolute left-1/4 right-1/4 top-1/2 h-px ${line}`} />
          <span className={`absolute left-1/4 top-1/2 h-1/2 w-px ${line}`} />
          <span className={`absolute right-1/4 top-1/2 h-1/2 w-px ${line}`} />
          <GenerationLabel floating>Their children</GenerationLabel>
        </div>
        <div className="grid grid-cols-2">
          {tree.children.map((child) => (
            <Couple key={child.partners.join()} ids={child.partners} />
          ))}
        </div>

        <div className="relative grid h-20 grid-cols-2 sm:h-24">
          {tree.children.map((child) => (
            <span key={child.partners.join()} className={`mx-auto block h-full w-px ${line}`} />
          ))}
          <GenerationLabel floating>Their grandchildren</GenerationLabel>
        </div>
        <div className="grid grid-cols-2">
          {tree.children.map((child) =>
            child.children.map((grandchild) => <Couple key={grandchild.partners.join()} ids={grandchild.partners} />),
          )}
        </div>
      </div>

      {/* The two special kinds of profile */}
      <section className="mx-auto mt-20 grid max-w-6xl gap-x-12 px-5 sm:px-10 md:grid-cols-2">
        <ProfileNote
          person={leo}
          label="A child profile"
          title={`${leo.firstName}, ${yearOf(family.today) - leo.born} years old`}
        >
          {leo.firstName} has no account of his own. {leo.note.split(". ").slice(1).join(". ")}
        </ProfileNote>
        <ProfileNote person={arthur} label="In loving memory" title={`${arthur.fullName}, ${lifeSpan(arthur)}`}>
          {arthur.note} He is part of {arthurMemories} memories here.
        </ProfileNote>
      </section>

      <div className="px-5 pt-12 text-center">
        <CButton variant="ghost" className="w-full sm:w-auto">
          Invite a family member
        </CButton>
      </div>
    </CShell>
  );
}

function GenerationLabel({ children, floating = false }: { children: ReactNode; floating?: boolean }) {
  return (
    <p
      className={`c-label z-10 w-fit whitespace-nowrap bg-c-bg px-4 py-1 text-c-muted ${
        floating ? "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" : "mx-auto mb-5"
      }`}
    >
      {children}
    </p>
  );
}

function Couple({ ids }: { ids: string[] }) {
  return (
    <div className="flex items-start justify-center gap-1 sm:gap-2">
      {ids.map((id) => (
        <PersonTile key={id} person={getPerson(id)} />
      ))}
    </div>
  );
}

function PersonTile({ person }: { person: Person }) {
  return (
    <div className="w-[80px] sm:w-[164px]">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-c-raise">
        <Photo
          id={person.photo}
          sizes="(min-width: 640px) 164px, 80px"
          className={`absolute inset-0 h-full w-full object-cover ${person.died ? "grayscale" : ""}`}
        />
      </div>
      <p className="mt-2 text-[16px] leading-tight sm:mt-3 sm:text-[22px] sm:font-light">{person.firstName}</p>
      <p className="mt-0.5 text-[12px] leading-tight text-c-muted sm:text-[15px]">{lifeSpan(person)}</p>
      {person.profile === "remembrance" ? (
        <p className="mt-1 text-[11px] font-medium uppercase leading-tight tracking-[0.1em] text-c-accent sm:text-[12px] sm:tracking-[0.18em]">
          In memory
        </p>
      ) : null}
      {person.profile === "child" ? (
        <p className="mt-1 text-[11px] font-medium uppercase leading-tight tracking-[0.1em] text-c-accent sm:text-[12px] sm:tracking-[0.18em]">
          Child profile
        </p>
      ) : null}
    </div>
  );
}

function ProfileNote({
  person,
  label,
  title,
  children,
}: {
  person: Person;
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-5 border-t border-c-line py-8 sm:gap-7">
      <div className="relative aspect-[3/4] w-[96px] shrink-0 self-start overflow-hidden rounded-[4px] bg-c-raise sm:w-[128px]">
        <Photo
          id={person.photo}
          sizes="128px"
          className={`absolute inset-0 h-full w-full object-cover ${person.died ? "grayscale" : ""}`}
        />
      </div>
      <div>
        <CLabel className="text-c-accent">{label}</CLabel>
        <h2 className="mt-2 text-[1.6rem] font-light leading-tight">{title}</h2>
        <p className="mt-3 text-[17px] leading-relaxed text-c-muted">{children}</p>
      </div>
    </div>
  );
}
