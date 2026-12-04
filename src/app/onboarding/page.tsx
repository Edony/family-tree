import type { Metadata } from "next";
import { Onboarding } from "@/features/onboarding/onboarding";

export const metadata: Metadata = {
  title: "Welcome",
  robots: { index: false },
};

export default function OnboardingPage() {
  return <Onboarding />;
}
