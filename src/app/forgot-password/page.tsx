import type { Metadata } from "next";
import { branchDrawings } from "@/features/account/art";
import { ForgotPassword } from "@/features/account/forgot-password";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Get a link to choose a new password.",
};

export default function ForgotPasswordPage() {
  return <ForgotPassword drawings={branchDrawings()} />;
}
