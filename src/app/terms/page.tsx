import type { Metadata } from "next";
import { ComingPage } from "@/components/site/coming-page";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return <ComingPage title="Terms" text="Our terms are being written." />;
}
