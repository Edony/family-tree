import type { Metadata } from "next";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "Memory vault" };

export default function VaultPage() {
  return <ComingSoon title="Memory vault" text="All the photos, stories and letters, kept in one safe place." />;
}
