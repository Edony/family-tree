import type { Metadata } from "next";
import { Suspense } from "react";
import { MembersSkeleton } from "@/components/site/page-skeletons";
import { MembersPage } from "@/features/members/members-page";

export const metadata: Metadata = { title: "Family members" };

export default function Members() {
  return (
    <Suspense fallback={<MembersSkeleton />}>
      <MembersPage />
    </Suspense>
  );
}
