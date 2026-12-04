import type { Metadata } from "next";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return <ComingSoon title="My profile" text="How the family sees you: your photo, your story, your memories." />;
}
