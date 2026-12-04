import type { Metadata } from "next";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <ComingSoon title="Notifications" text="What the family added and who joined, since you last looked." />;
}
