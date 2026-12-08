import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminRequests } from "@/features/admin/admin-requests";

export const metadata: Metadata = { title: "Requests" };

export default function RequestsPage() {
  return (
    <Suspense fallback={null}>
      <AdminRequests />
    </Suspense>
  );
}
