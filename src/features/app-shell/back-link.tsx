"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { HOME } from "./places";

const look =
  "-ml-2 inline-flex min-h-tap cursor-pointer items-center gap-2 justify-self-start rounded-full px-2 text-lg text-ink-soft transition-colors hover:text-forest print:hidden";

/** The way back to the page a member came from, above the page's title: "← Letters for you", "← Memory vault". */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={look}>
      <ArrowLeft aria-hidden="true" className="size-5" />
      {children}
    </Link>
  );
}

/** "← Back", to whichever page led here; Home when the page was opened on its own, from a link or a new tab. */
export function GoBack() {
  const router = useRouter();
  return (
    <button
      type="button"
      data-leaves
      onClick={() => (window.history.length > 1 ? router.back() : router.push(HOME))}
      className={look}
    >
      <ArrowLeft aria-hidden="true" className="size-5" />
      Back
    </button>
  );
}
