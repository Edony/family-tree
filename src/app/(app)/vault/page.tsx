import type { Metadata } from "next";
import { VaultPage } from "@/features/vault/vault-page";

export const metadata: Metadata = { title: "Memory vault" };

export default function Page() {
  return <VaultPage />;
}
