import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";

interface AccountShellProps {
  /** What grows around the card */
  around: ReactNode;
  /** The way to the neighbouring page, at the top right */
  other?: { question: string; href: string; label: string };
  children: ReactNode;
}

/** Pages on the way in: one short task on a card in the middle. Fits one screen. */
export function AccountShell({ around, other, children }: AccountShellProps) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-ivory text-ink">
      <div className="relative min-h-38 flex-1 max-sm:short:min-h-21 sm:min-h-56 lg:fixed lg:inset-0 [&>*]:absolute [&>*]:inset-0 [&>*]:overflow-hidden">
        {around}
      </div>
      <Link href="/" className="absolute top-2 left-5 z-10 inline-flex min-h-tap items-center rounded-sm sm:left-8 lg:top-4">
        <Wordmark className="max-sm:gap-2" />
      </Link>
      {other && (
        <p className="absolute top-2 right-5 z-10 flex min-h-tap items-center gap-2 text-forest sm:right-8 lg:top-4">
          <span className="text-ink-soft max-xl:hidden">{other.question}</span>
          <Link
            href={other.href}
            className="inline-flex min-h-tap items-center font-medium underline decoration-gold underline-offset-6 hover:decoration-forest"
          >
            {other.label}
          </Link>
        </p>
      )}
      <main className="relative z-1 flex flex-col justify-center sm:px-8 sm:pb-8 lg:min-h-dvh lg:pt-6 lg:pb-6 short:lg:py-3">
        <div className="mx-auto w-full max-w-[31rem] bg-paper px-5 pt-5 pb-4 shadow-lifted ring-1 ring-line max-sm:rounded-t-2xl sm:rounded-2xl sm:px-9 sm:py-8 short:lg:py-5">
          {children}
        </div>
      </main>
    </div>
  );
}
