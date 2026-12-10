import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";

interface AccountShellProps {
  /** What grows around the card */
  around: ReactNode;
  children: ReactNode;
}

/** Pages on the way in: one short task on a card in the middle, on a phone too. Fits one screen. */
export function AccountShell({ around, children }: AccountShellProps) {
  return (
    <div className="relative flex min-h-dvh flex-col justify-center bg-ivory text-ink">
      <div className="fixed inset-0 [&>*]:absolute [&>*]:inset-0 [&>*]:overflow-hidden">
        {around}
      </div>
      <Link
        href="/"
        className="absolute top-2 left-5 z-10 inline-flex min-h-tap items-center rounded-sm sm:left-8 lg:top-4"
      >
        <Wordmark className="max-sm:gap-2" />
      </Link>
      <main className="relative z-1 flex min-h-dvh flex-col justify-center px-4 py-16 sm:px-8 lg:py-6 short:lg:py-3">
        <div className="mx-auto w-full max-w-[31rem] bg-paper px-5 pt-5 pb-4 shadow-lifted ring-1 ring-line max-sm:text-[0.9375rem] max-sm:[&_button[type=submit]]:text-[1rem] max-sm:[&_input]:text-[1rem] max-sm:[&_input::placeholder]:text-[0.9375rem] max-sm:[&_input:not([type=checkbox])]:min-h-12 max-sm:[&_input[type=checkbox]]:size-4.5 rounded-2xl sm:px-9 sm:py-8 short:lg:py-5">
          {children}
        </div>
      </main>
    </div>
  );
}
