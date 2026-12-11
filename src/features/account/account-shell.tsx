import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { cn } from "@/lib/cn";
import "./account-shell.css";

interface AccountShellProps {
  /** What grows around the card */
  around: ReactNode;
  /** A photo beside the form, on a wide screen: the card grows to two columns */
  photo?: string;
  children: ReactNode;
}

/**
 * Pages on the way in: one short task on a card in the middle, on a phone too. Fits one screen. With a photo, a wide
 * screen shows it beside the form. A lower screen draws the card smaller so it still fits (account-shell.css).
 */
export function AccountShell({ around, photo, children }: AccountShellProps) {
  return (
    <div className="relative flex min-h-dvh flex-col justify-center bg-ivory text-ink">
      <div className="fixed inset-0 [&>*]:absolute [&>*]:inset-0 [&>*]:overflow-hidden">{around}</div>
      <Link
        href="/"
        className="absolute top-2 left-5 z-10 inline-flex min-h-tap items-center rounded-sm sm:left-8 lg:top-4"
      >
        <Wordmark className="max-sm:gap-2" />
      </Link>
      <main className="relative z-1 flex min-h-dvh flex-col justify-center px-4 py-16 sm:px-8 lg:py-6 short:lg:py-3">
        <div
          className={cn(
            "account-card mx-auto w-full max-w-[31rem] overflow-hidden rounded-2xl bg-paper shadow-lifted ring-1 ring-line",
            photo && "xl:grid xl:max-w-[56rem] xl:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)]",
          )}
        >
          <div className="px-5 pt-5 pb-4 max-sm:text-[0.9375rem] max-sm:[&_button[type=submit]]:text-[1rem] max-sm:[&_input]:text-[1rem] max-sm:[&_input::placeholder]:text-[0.9375rem] max-sm:[&_input:not([type=checkbox])]:min-h-12 max-sm:[&_input[type=checkbox]]:size-4.5 sm:px-9 sm:py-8 short:lg:py-5">
            {children}
          </div>
          {photo && (
            <div className="relative max-xl:hidden">
              <Image src={photo} alt="" fill sizes="1280px" priority className="object-cover" />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
