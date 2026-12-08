import type { Metadata } from "next";
import { Suspense } from "react";
import { adminUsers } from "@/data/mock-admin";
import { AdminUser } from "@/features/admin/admin-user";

type Params = PageProps<"/admin/users/[id]">["params"];

export function generateStaticParams() {
  return adminUsers.map((user) => ({ id: user.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const user = adminUsers.find((one) => one.id === id);
  return { title: user ? `${user.firstName} ${user.lastName}` : "User" };
}

export default function UserPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <User params={params} />
    </Suspense>
  );
}

async function User({ params }: { params: Params }) {
  const { id } = await params;
  return <AdminUser id={id} />;
}
