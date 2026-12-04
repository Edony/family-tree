import type { Metadata } from "next";
import { branchDrawings } from "@/features/account/art";
import { LogIn } from "@/features/account/log-in";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your family space.",
};

export default function LoginPage() {
  return <LogIn drawings={branchDrawings()} />;
}
