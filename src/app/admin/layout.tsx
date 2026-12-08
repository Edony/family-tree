import type { Metadata } from "next";
import type { ReactNode } from "react";
import { platform } from "@/config/platform";
import { AdminShell } from "@/features/admin/admin-shell";

export const metadata: Metadata = {
  title: { default: "Admin", template: `%s · Admin · ${platform.name}` },
  robots: { index: false, follow: false },
};

/** The admin area, for the platform's own team, apart from the family app. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
