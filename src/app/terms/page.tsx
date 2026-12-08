import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { terms } from "@/content/legal/terms";

export const metadata: Metadata = { title: terms.title };

export default function TermsPage() {
  return <LegalPage text={terms} />;
}
