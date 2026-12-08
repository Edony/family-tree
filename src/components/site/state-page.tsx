import Link from "next/link";
import type { ReactNode } from "react";
import { RingMark, Wordmark } from "@/components/brand/wordmark";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/cn";

/**
 * A page that says something didn't go as planned: an address that leads nowhere, a page that broke, or one kept
 * for someone else. Calm, in a few words, with the way back. On its own it fills the screen under the wordmark;
 * inside the app or the admin area (`inShell`) it sits where the page would have been.
 */
export function StatePage({
  title,
  text,
  inShell = false,
  children,
}: {
  title: string;
  text: string;
  inShell?: boolean;
  /** The ways on: buttons or links */
  children: ReactNode;
}) {
  const body = (
    <div className="grid max-w-xl justify-items-center gap-5 text-center">
      <RingMark className="size-20 text-forest" />
      <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-balance text-forest">{title}</h1>
      <p className="max-w-[30em] text-lg text-pretty text-ink-soft">{text}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );

  if (inShell) {
    return <div className={cn("grid place-items-center px-5 py-20 sm:py-28")}>{body}</div>;
  }
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-ivory text-ink">
      <header className="px-5 py-6 sm:px-8">
        <Link href="/" className="inline-block rounded-md">
          <Wordmark />
        </Link>
      </header>
      <main className="grid place-items-center px-5 pb-24">{body}</main>
    </div>
  );
}

/** "This page isn't here": the words, and the two ways back the flow has, Home and the front page. */
export function NotFoundPage({ inShell = false }: { inShell?: boolean }) {
  return (
    <StatePage
      inShell={inShell}
      title="We couldn’t find this page"
      text="The link may be old, or the address may have a small mistake in it. Everything your family keeps is safe."
    >
      <ButtonLink href="/dashboard">Go to Home</ButtonLink>
      <ButtonLink href="/" variant="outline">
        Go to the front page
      </ButtonLink>
    </StatePage>
  );
}

/** "This one isn't shared with you": a memory or a page kept for someone else. */
export function NoAccessPage({ inShell = false }: { inShell?: boolean }) {
  return (
    <StatePage
      inShell={inShell}
      title="This isn’t shared with you"
      text="It is kept for someone else in the family. If you think it was meant for you, ask the person who added it."
    >
      <ButtonLink href="/dashboard">Go to Home</ButtonLink>
    </StatePage>
  );
}
