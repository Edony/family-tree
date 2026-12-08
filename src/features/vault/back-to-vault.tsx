"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/features/app-shell/back-link";
import { VAULT } from "./vault-data";

/** Added to a link from the vault, so the page it opens can lead back to the same view: "?from=/vault?show=drafts". */
export const fromVault = (back: string) => `from=${encodeURIComponent(back)}`;

function Back() {
  const from = useSearchParams().get("from");
  // Only ever back into the vault, never to an address someone put in the link.
  if (from !== VAULT && !from?.startsWith(`${VAULT}?`)) return null;
  return <BackLink href={from}>Memory vault</BackLink>;
}

/** "← Memory vault", on a memory or its editor opened from the vault. Nothing otherwise. */
export function BackToVault() {
  return (
    <Suspense fallback={null}>
      <Back />
    </Suspense>
  );
}
