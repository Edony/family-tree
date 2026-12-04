import type { Metadata } from "next";
import { ComingPage } from "@/components/site/coming-page";

export const metadata: Metadata = { title: "Your family" };

export default function DashboardPage() {
  return <ComingPage title="Your family" text="The home page of your family space is being made." />;
}
