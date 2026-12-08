import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { family, fullName, getPerson } from "@/data/mock-family";
import { AppPage } from "@/features/app-shell/app-page";
import { PersonProfile } from "@/features/profile/person-profile";

type Params = PageProps<"/members/[id]">["params"];

export function generateStaticParams() {
  return family.people.map((person) => ({ id: person.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const person = getPerson(id);
  return { title: person ? fullName(person) : "Family member" };
}

/** A person's profile. Someone added on the Family members page has one too, kept in the browser tab. */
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
  return <PersonProfile id={id} />;
}
