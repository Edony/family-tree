import type { Metadata } from "next";
import { AcceptInvitation } from "@/features/invitation/accept-invitation";

export const metadata: Metadata = {
  title: "You’re invited",
  robots: { index: false },
};

export default function InvitePage() {
  return <AcceptInvitation />;
}
