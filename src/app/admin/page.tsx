import type { Metadata } from "next";
import { platform } from "@/config/platform";
import { AdminDashboard } from "@/features/admin/admin-dashboard";

// The layout's title template reaches only the pages below it, so this one spells the title out.
export const metadata: Metadata = { title: { absolute: `Dashboard · Admin · ${platform.name}` } };

export default function AdminPage() {
  return <AdminDashboard />;
}
