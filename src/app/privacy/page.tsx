import type { Metadata } from "next";
import { ComingPage } from "@/components/site/coming-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return <ComingPage title="Privacy policy" text="Our privacy policy is being written." />;
}
