import type { ReactNode } from "react";
import { AppShell } from "@/features/app-shell/app-shell";

/** Every page of a signed-in member sits inside the same shell. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
