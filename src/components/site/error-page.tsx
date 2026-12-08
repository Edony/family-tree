"use client";

import { Button, ButtonLink } from "@/components/ui";
import { StatePage } from "./state-page";

/**
 * "Something went wrong": a page that broke while it was drawn. It never says what broke, only that nothing is lost,
 * and offers to try again, which draws the page once more.
 */
export function ErrorPage({
  retry,
  home = "/dashboard",
  inShell = false,
}: {
  retry: () => void;
  home?: string;
  inShell?: boolean;
}) {
  return (
    <StatePage
      inShell={inShell}
      title="Something went wrong"
      text="It isn’t anything you did, and nothing you added is lost. Please try again in a moment."
    >
      <Button onClick={() => retry()}>Try again</Button>
      <ButtonLink href={home} variant="outline">
        Go to Home
      </ButtonLink>
    </StatePage>
  );
}
