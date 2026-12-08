import type { Metadata } from "next";
import { Suspense } from "react";
import { adminFamilies } from "@/data/mock-admin";
import { AdminFamily } from "@/features/admin/admin-families";

type Params = PageProps<"/admin/families/[id]">["params"];

export function generateStaticParams() {
  return adminFamilies.map((family) => ({ id: family.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  return { title: adminFamilies.find((family) => family.id === id)?.name ?? "Family" };
}

export default function FamilyPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Family params={params} />
    </Suspense>
  );
}

async function Family({ params }: { params: Params }) {
  const { id } = await params;
  return <AdminFamily id={id} />;
}
