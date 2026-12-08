import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** The way back to the page a member came from, above the page's title: "← Letters for you", "← Memory vault". */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-tap items-center gap-2 justify-self-start rounded-full px-2 text-lg text-ink-soft transition-colors hover:text-forest"
    >
      <ArrowLeft aria-hidden="true" className="size-5" />
      {children}
    </Link>
  );
}
