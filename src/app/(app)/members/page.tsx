import type { Metadata } from "next";
import { ComingSoon } from "@/features/app-shell/app-page";

export const metadata: Metadata = { title: "Family members" };

export default function MembersPage() {
  return <ComingSoon title="Family members" text="The people in your family space, and who to invite next." />;
}
