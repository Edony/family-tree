"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MailOpen } from "lucide-react";
import { Button } from "@/components/ui";

const WAIT_SECONDS = 30;

interface CheckEmailProps {
  email: string;
  /** Sends the same email once more */
  send: (email: string) => Promise<void>;
  onChangeEmail: () => void;
  /** What the email is for */
  children: ReactNode;
  /** While there is no back end and no email arrives: where the link in the email would take you. */
  demoLink: string;
}

/** After an email went out: where to look for it, and what to do if it doesn’t come. */
export function CheckEmail({ email, send, onChangeEmail, children, demoLink }: CheckEmailProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [left, setLeft] = useState(WAIT_SECONDS);
  const [sending, setSending] = useState(false);
  const [said, setSaid] = useState("");

  useEffect(() => heading.current?.focus(), []);

  const waiting = left > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setLeft((now) => Math.max(0, now - 1)), 1000);
    return () => clearInterval(timer);
  }, [waiting]);

  async function resend() {
    setSending(true);
    setSaid("");
    try {
      await send(email);
      setSaid("We sent it again.");
      setLeft(WAIT_SECONDS);
    } catch {
      setSaid("We couldn’t send it just now. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-[clamp(2rem,8.6vw,2.75rem)] leading-tight font-light text-forest outline-none"
      >
        Check your email
      </h1>
      <p className="mt-5 text-lg text-pretty text-ink-soft">{children}</p>
      <p className="mt-4 text-base text-pretty text-ink-soft">
        It can take a minute. If it isn’t there, look in your spam or junk folder.
      </p>

      <div className="mt-7 flex flex-col items-start gap-x-7 gap-y-3 sm:flex-row sm:items-center">
        <Button
          variant="outline"
          onClick={resend}
          loading={sending}
          disabled={waiting && !sending}
          className="w-full enabled:cursor-pointer sm:w-auto"
        >
          {sending ? "Sending" : "Send it again"}
        </Button>
        <Button variant="quiet" onClick={onChangeEmail} className="w-full cursor-pointer sm:w-auto">
          Use a different email
        </Button>
      </div>
      <p className="mt-4 min-h-7 text-ink-soft">
        <span role="status">{said}</span> {waiting && <span>You can send it again in {left} seconds.</span>}
      </p>

      {/* While there is no back end: opens what the link in the email would, so the pages can be tried in order. */}
      <Link
        href={demoLink}
        className="mt-4 inline-flex min-h-tap items-center gap-2 rounded-full border-2 border-dashed border-line-strong px-5 font-medium text-forest transition-colors hover:border-forest hover:bg-ivory [&_svg]:size-5"
      >
        <MailOpen aria-hidden="true" />
        Open the email (demo)
      </Link>
    </>
  );
}
