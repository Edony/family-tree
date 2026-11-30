import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { family, memories, tree } from "@/data/family";
import type { Person } from "@/data/family";
import { getPerson, lifeSpan, yearOf } from "@/lib/memories";
import { AButton, AKicker, AShell } from "../_components/ui";

export const metadata: Metadata = { title: "Family tree" };

const line = "bg-a-ink/45";

export default function TreeA() {
  const leo = getPerson("leo");
  const arthur = getPerson("arthur");
  const arthurMemories = memories.filter((m) => m.peopleIds.includes(arthur.id)).length;

  return (
    <AShell active="tree">
      <section className="mx-auto max-w-4xl px-5 pt-12 text-center sm:pt-16">
        <AKicker>Three generations &middot; eight people</AKicker>
        <h1 className="mt-4 font-a-display text-[2.8rem] leading-[1.05] tracking-tight sm:text-[4.25rem]">
          {family.name}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[20px] text-a-ink/85">
          Everyone who belongs to this album, from Arthur and Margaret to the youngest.
        </p>
      </section>

      {/* The tree, one band per generation */}
      <div className="mx-auto mt-14 max-w-4xl px-3 sm:px-5">
        <Band label="Grandparents">
          <div className="pt-10">
            <Couple ids={tree.partners} />
          </div>
          <span className={`mx-auto block h-10 w-px ${line}`} />
        </Band>

        <Band label="Their children">
          {/* One line down from the grandparents, splitting in two */}
          <div className="relative h-16">
            <span className={`absolute left-1/2 top-0 h-1/2 w-px ${line}`} />
            <span className={`absolute left-1/4 right-1/4 top-1/2 h-px ${line}`} />
            <span className={`absolute left-1/4 top-1/2 h-1/2 w-px ${line}`} />
            <span className={`absolute right-1/4 top-1/2 h-1/2 w-px ${line}`} />
          </div>
          <div className="grid grid-cols-2">
            {tree.children.map((child) => (
              <Couple key={child.partners.join()} ids={child.partners} />
            ))}
          </div>
          <div className="grid grid-cols-2">
            {tree.children.map((child) => (
              <span key={child.partners.join()} className={`mx-auto block h-10 w-px ${line}`} />
            ))}
          </div>
        </Band>

        <Band label="Their grandchildren">
          <div className="grid grid-cols-2">
            {tree.children.map((child) => (
              <span key={child.partners.join()} className={`mx-auto block h-10 w-px ${line}`} />
            ))}
          </div>
          <div className="grid grid-cols-2 pb-4">
            {tree.children.map((child) =>
              child.children.map((grandchild) => (
                <Couple key={grandchild.partners.join()} ids={grandchild.partners} />
              )),
            )}
          </div>
        </Band>
      </div>

      {/* The two special kinds of profile */}
      <section className="mx-auto mt-16 grid max-w-5xl gap-8 px-5 md:grid-cols-2">
        <ProfileNote
          person={leo}
          kicker="A child profile"
          title={`${leo.firstName}, age ${yearOf(family.today) - leo.born}`}
        >
          {leo.firstName} has no account of his own. {leo.note.split(". ").slice(1).join(". ")} Everything added
          about him is kept safe until then.
        </ProfileNote>
        <ProfileNote person={arthur} kicker="In loving memory" title={`${arthur.fullName}, ${lifeSpan(arthur)}`}>
          {arthur.note} He is part of {arthurMemories} memories in this album, and he left two letters behind for
          the family.
        </ProfileNote>
      </section>

      <div className="mt-12 px-5 text-center">
        <AButton className="w-full sm:w-auto">Invite a family member</AButton>
      </div>
    </AShell>
  );
}

function Band({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="relative border-t border-a-rule">
      <h2 className="a-caps absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-a-paper px-4 text-[12px] font-semibold text-a-soft sm:text-[13px]">
        {label}
      </h2>
      {children}
    </section>
  );
}

function Couple({ ids }: { ids: string[] }) {
  return (
    <div className="flex items-start justify-center">
      {ids.map((id, index) => (
        <div key={id} className="flex items-start">
          {index > 0 ? <span className={`mt-[48px] h-px w-2 sm:mt-[84px] sm:w-8 ${line}`} aria-hidden /> : null}
          <PersonNode person={getPerson(id)} />
        </div>
      ))}
    </div>
  );
}

function PersonNode({ person }: { person: Person }) {
  return (
    <div className="flex w-[80px] flex-col items-center text-center sm:w-[156px]">
      <div
        className={`a-oval h-[96px] w-[76px] sm:h-[168px] sm:w-[134px] ${person.died ? "a-remembered" : ""}`}
      >
        <div>
          <Photo id={person.photo} sizes="(min-width: 640px) 134px, 76px" className="h-full w-full object-cover" />
        </div>
      </div>
      <p className="mt-3 font-a-display text-[17px] leading-tight sm:text-[25px]">{person.firstName}</p>
      <p className="mt-0.5 text-[13px] italic leading-tight text-a-soft sm:text-[16px]">{lifeSpan(person)}</p>
      {person.profile === "remembrance" ? (
        <p className="a-caps mt-1.5 text-[10px] font-semibold leading-tight text-a-accent sm:text-[12px]">
          In loving memory
        </p>
      ) : null}
      {person.profile === "child" ? (
        <p className="a-caps mt-1.5 text-[10px] font-semibold leading-tight text-a-accent sm:text-[12px]">
          Child profile
        </p>
      ) : null}
    </div>
  );
}

function ProfileNote({
  person,
  kicker,
  title,
  children,
}: {
  person: Person;
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-5 border border-a-rule bg-a-page p-6 sm:gap-6 sm:p-8">
      <div className={`a-oval h-[104px] w-[84px] shrink-0 ${person.died ? "a-remembered" : ""}`}>
        <div>
          <Photo id={person.photo} sizes="84px" className="h-full w-full object-cover" />
        </div>
      </div>
      <div>
        <AKicker className="text-a-accent">{kicker}</AKicker>
        <h3 className="mt-1 font-a-display text-[1.5rem] leading-tight">{title}</h3>
        <p className="mt-2 text-[17px] leading-relaxed text-a-ink/85">{children}</p>
      </div>
    </div>
  );
}
