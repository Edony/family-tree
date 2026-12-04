import type { Metadata } from "next";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "Account settings" };

export default function SettingsPage() {
  return <ComingSoon title="Account settings" text="Your email, your password and what we write to you about." />;
}
