import type { Metadata } from "next";
import { branchDrawings } from "@/features/account/art";
import { SignUp } from "@/features/account/sign-up";

export const metadata: Metadata = {
  title: "Start your family space",
  description: "Create your account and open a private space for your family.",
};

export default function SignUpPage() {
  return <SignUp drawings={branchDrawings()} />;
}
