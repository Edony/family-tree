import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard, EmptyDashboard } from "@/features/dashboard/dashboard";
import { NewFamilySwitch } from "@/features/dashboard/new-family-switch";

export const metadata: Metadata = { title: "Home" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<Dashboard />}>
      <NewFamilySwitch full={<Dashboard />} empty={<EmptyDashboard />} />
    </Suspense>
  );
}
