import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar, ButtonLink, Loading } from "@/components/ui";
import { family, fullName, getPerson } from "@/data/mock-family";
import { AppPage, ComingSoon } from "@/features/app-shell/app-page";

type Params = PageProps<"/members/[id]">["params"];

export function generateStaticParams() {
  return family.people.map((person) => ({ id: person.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const person = getPerson(id);
  return { title: person ? fullName(person) : "Family member" };
}

/** Stands in for a person's profile until it is built, so the names on a memory already lead somewhere. */
export default function PersonPage({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <AppPage>
          <Loading label="Opening the profile" />
        </AppPage>
      }
    >
      <Person params={params} />
    </Suspense>
  );
}

async function Person({ params }: { params: Params }) {
  const { id } = await params;
  const person = getPerson(id);
  if (!person) notFound();
  return (
    <ComingSoon title={fullName(person)} text={`${person.firstName}’s own page, with their story and their memories.`}>
      <Avatar name={fullName(person)} photo={person.photo} size="xl" decorative />
      <p className="max-w-[26em] font-display text-xl text-pretty text-ink">{person.about}</p>
      <ButtonLink href={`/timeline?person=${person.id}`} variant="outline">
        {person.firstName}’s memories
      </ButtonLink>
    </ComingSoon>
  );
}
