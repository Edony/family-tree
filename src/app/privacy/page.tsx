import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { privacy } from "@/content/legal/privacy";

export const metadata: Metadata = { title: privacy.title };

export default function PrivacyPage() {
  return <LegalPage text={privacy} />;
}
