"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

/** The one question on the screen. On every screen after the first, focus moves to it, so the screen reader reads it. */
export function Question({ announce, children }: { announce: boolean; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (announce) heading.current?.focus();
  }, [announce]);
  return (
    <h1
      ref={heading}
      tabIndex={-1}
      className="text-[clamp(2.25rem,7vw,3rem)] leading-[1.08] font-light text-balance text-forest outline-none"
    >
      {children}
    </h1>
  );
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-lg text-pretty text-ink-soft">{children}</p>;
}

export interface Step {
  label: string;
}

/** Where they are in the few steps. Only the step's name is shown, never a count of screens. */
export function Progress({ steps, current }: { steps: Step[]; current: number }) {
  return (
    <nav aria-label="Welcome steps">
      <p className="sr-only">
        Step {current + 1} of {steps.length}
      </p>
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((step, i) => (
          <li
            key={step.label}
            aria-current={i === current ? "step" : undefined}
            className="flex items-center gap-2 sm:gap-3"
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={cn("h-0.5 w-5 rounded-full sm:w-10", i <= current ? "bg-forest" : "bg-line")}
              />
            )}
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "size-3 rounded-full transition-colors",
                  i < current && "bg-forest",
                  i === current && "bg-gold ring-4 ring-gold/25",
                  i > current && "bg-line-strong",
                )}
              />
              <span
                className={cn(
                  "text-sm whitespace-nowrap",
                  i === current ? "font-medium text-ink" : "text-ink-soft",
                  i !== current && "max-sm:sr-only",
                )}
              >
                {step.label}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

interface StepButtonsProps {
  onBack?: () => void;
  onSkip: () => void;
  /** The words on the main button */
  next: string;
  busy?: boolean;
}

/** Back, Skip for now and Continue. On a phone they stay at the bottom of the screen, within reach of a thumb. */
export function StepButtons({ onBack, onSkip, next, busy }: StepButtonsProps) {
  return (
    <div
      data-bottom-bar
      className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:border-t max-sm:border-line max-sm:bg-ivory/95 max-sm:px-5 max-sm:pt-1 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-sm:backdrop-blur-sm sm:border-t sm:border-line sm:pt-6"
    >
      <div className="mx-auto grid max-w-[36rem] grid-cols-2 items-center gap-x-3 sm:mx-0 sm:flex sm:max-w-none">
        <span>
          {onBack && (
            <Button
              variant="quiet"
              onClick={onBack}
              disabled={busy}
              className="cursor-pointer text-sm! text-ink-soft! underline-offset-4! hover:text-forest! max-sm:-ml-2 max-sm:min-h-tap [&_svg]:size-4!"
            >
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
          )}
        </span>
        <Button
          variant="quiet"
          onClick={onSkip}
          disabled={busy}
          className="cursor-pointer justify-self-end text-sm! whitespace-nowrap text-ink-soft! underline-offset-4! hover:text-forest! max-sm:-mr-2 max-sm:min-h-tap sm:ml-auto"
        >
          Skip for now
        </Button>
        <Button type="submit" loading={busy} className="col-span-2 w-full cursor-pointer sm:w-auto sm:min-w-44">
          {next}
        </Button>
      </div>
    </div>
  );
}
