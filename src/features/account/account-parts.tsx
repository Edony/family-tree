import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A link inside the card: underlined in gold, and big enough to tap. */
export const textLink =
  "inline-flex min-h-tap items-center font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest";

interface CardHeadingProps {
  /** h2 when the page has its main heading elsewhere */
  as?: "h1" | "h2";
  announce?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * The card's heading. When the card changes to say something new, `announce` moves focus to it,
 * so a screen reader reads the news and the keyboard starts from the top.
 */
export function CardHeading({ as: Tag = "h1", announce, className, children }: CardHeadingProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (announce) heading.current?.focus();
  }, [announce]);
  return (
    <Tag
      ref={heading}
      tabIndex={-1}
      className={cn(
        "text-[clamp(1.75rem,7.5vw,2.625rem)] leading-tight font-light text-wrap text-forest outline-none",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function BackToLogIn() {
  return (
    <p className="mt-5 text-center max-sm:short:mt-2">
      <Link href="/login" className={textLink}>
        Back to log in
      </Link>
    </p>
  );
}

/** Opens beside the form, so nothing typed is lost. */
export function Policy({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      target="_blank"
      className="font-medium text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </Link>
  );
}
