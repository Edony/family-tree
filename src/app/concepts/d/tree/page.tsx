import type { Metadata } from "next";
import type { ReactNode } from "react";
import { family, memories, tree } from "@/data/family";
import type { Person } from "@/data/family";
import { getPerson, lifeSpan, yearOf } from "@/lib/memories";
import { DArch, DButton, DLabel, DShell } from "../_components/ui";

export const metadata: Metadata = { title: "Family tree" };

const line = "bg-d-gold-light/70";

export default function TreeD() {
  const leo = getPerson("leo");
  const arthur = getPerson("arthur");
  const arthurMemories = memories.filter((m) => m.peopleIds.includes(arthur.id)).length;

  return (
    <DShell active="tree">
      {/* The whole tree sits on forest green, portraits in gold-lined arches */}
      <section className="bg-d-forest text-d-cream">
        <div className="mx-auto max-w-6xl px-5 pt-10 text-center sm:pt-14">
          <DLabel light center>
            Three generations &middot; eight people
          </DLabel>
          <h1 className="mt-5 font-d-display text-[3.2rem] font-medium leading-none tracking-tight sm:text-[4.75rem]">
            {family.name}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[19px] text-d-cream/85">
            Everyone who belongs here, from Arthur and Margaret to the youngest.
          </p>
        </div>

        <div className="mx-auto max-w-4xl px-2 pb-16 pt-12 sm:px-5 sm:pb-20">
          <GenerationLabel>Grandparents</GenerationLabel>
          <Couple ids={tree.partners} />

          {/* One line down, splitting in two */}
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
      </section>

      {/* The two special kinds of profile */}
      <section className="mx-auto grid max-w-5xl gap-6 px-5 pt-14 md:grid-cols-2">
        <ProfileCard
          person={leo}
          label="A child profile"
          title={`${leo.firstName}, ${yearOf(family.today) - leo.born} years old`}
        >
          {leo.firstName} has no account of his own. {leo.note.split(". ").slice(1).join(". ")} Everything added about
          him is kept safe until then.
        </ProfileCard>
        <ProfileCard person={arthur} label="In loving memory" title={`${arthur.fullName}, ${lifeSpan(arthur)}`}>
          {arthur.note} He is part of {arthurMemories} memories here, and he left two letters behind for the family.
        </ProfileCard>
      </section>

      <div className="px-5 pt-10 text-center">
        <DButton className="w-full sm:w-auto">Invite a family member</DButton>
      </div>
    </DShell>
  );
}

function GenerationLabel({ children, floating = false }: { children: ReactNode; floating?: boolean }) {
  return (
    <p
      className={`d-caps z-10 w-fit whitespace-nowrap bg-d-forest px-4 py-1 text-[12px] text-d-gold-light sm:text-[13px] ${
        floating ? "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" : "mx-auto mb-6"
      }`}
    >
      {children}
    </p>
  );
}

function Couple({ ids }: { ids: string[] }) {
  return (
    <div className="flex items-start justify-center gap-1.5 sm:gap-5">
      {ids.map((id) => (
        <PersonNode key={id} person={getPerson(id)} />
      ))}
    </div>
  );
}

function PersonNode({ person }: { person: Person }) {
  return (
    <div className="flex w-[78px] flex-col items-center text-center sm:w-[150px]">
      {/* A gold line around the arch, like a framed portrait in the hallway */}
      <div className="d-arch w-[72px] border border-d-gold-light/80 p-[3px] sm:w-[132px] sm:p-[5px]">
        <DArch
          id={person.photo}
          sizes="(min-width: 640px) 132px, 72px"
          muted={Boolean(person.died)}
          className="aspect-[3/4] w-full"
        />
      </div>
      <p className="mt-2.5 font-d-display text-[1.2rem] font-semibold leading-tight sm:mt-3 sm:text-[1.75rem]">
        {person.firstName}
      </p>
      <p className="text-[12px] leading-tight text-d-cream/75 sm:text-[15px]">{lifeSpan(person)}</p>
      {person.profile === "remembrance" ? (
        <p className="d-caps mt-1.5 text-[10px] leading-tight text-d-gold-light sm:text-[12px]">In loving memory</p>
      ) : null}
      {person.profile === "child" ? (
        <p className="d-caps mt-1.5 text-[10px] leading-tight text-d-gold-light sm:text-[12px]">Child profile</p>
      ) : null}
    </div>
  );
}

function ProfileCard({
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
    <div className="flex gap-5 rounded-[18px] border border-d-line bg-d-ivory p-6 shadow-d-card sm:gap-7 sm:p-8">
      <DArch
        id={person.photo}
        sizes="104px"
        muted={Boolean(person.died)}
        className="aspect-[3/4] w-[84px] shrink-0 self-start sm:w-[104px]"
      />
      <div>
        <DLabel>{label}</DLabel>
        <h2 className="mt-2 font-d-display text-[1.75rem] font-semibold leading-tight text-d-forest">{title}</h2>
        <p className="mt-2 text-[17px] leading-relaxed text-d-soft">{children}</p>
      </div>
    </div>
  );
}
