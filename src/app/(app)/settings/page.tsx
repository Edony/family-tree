import type { Metadata } from "next";
import { SettingsPage } from "@/features/settings/settings-page";

export const metadata: Metadata = { title: "Account settings" };

export default function Settings() {
  return <SettingsPage />;
}
