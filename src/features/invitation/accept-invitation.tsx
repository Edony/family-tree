"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { Button, ButtonLink } from "@/components/ui";
import { CardHeading, textLink } from "@/features/account/account-parts";
import { rememberEmail } from "@/features/account/remembered-email";
import { InvitationLetter } from "./invitation-letter";
import { askForNewInvitation, findInvitation, logOut, type Invitation } from "./invitation-service";
import { JoinForm } from "./join-form";

/** Opened from the invitation email. The link carries its token in the address. */
export function AcceptInvitation() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-ivory text-ink">
      {/* eslint-disable-next-line @next/next/no-img-element -- a drawing: there is nothing for next/image to resize */}
      <img
        src="/landing/rings-behind-tree.svg"
        alt=""
        className="pointer-events-none absolute top-1/2 left-1/2 w-[max(110vw,110vh)] max-w-none -translate-1/2 opacity-60"
      />
      <Link
        href="/"
        className="absolute top-2 left-5 z-10 inline-flex min-h-tap items-center rounded-sm sm:left-8 lg:top-4"
      >
        <Wordmark className="max-sm:gap-2" />
      </Link>
      <Suspense>
        <FromTheLink />
      </Suspense>
    </div>
  );
}

function FromTheLink() {
  const invitation = findInvitation(useSearchParams().get("token"));
  if (!invitation) return <NotFound />;
  return (
    <main className="relative z-1 mx-auto grid w-full max-w-[74rem] grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 pt-20 pb-8 sm:px-8 sm:pt-24 sm:pb-12 lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_31rem] lg:gap-16 lg:py-14">
      <div className="mx-auto w-full max-w-xl lg:max-w-none">
        <InvitationLetter invitation={invitation} />
      </div>
      <Card>
        <Answer invitation={invitation} />
      </Card>
    </main>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[31rem] rounded-xl bg-paper px-5 py-6 shadow-lifted ring-1 ring-line sm:rounded-2xl sm:px-9 sm:py-8 lg:py-7">
      {children}
    </div>
  );
}

type Stage = "open" | "expired" | "used" | "other-account";

/** What the card says: the form, or why the door is closed and what to do about it. */
function Answer({ invitation }: { invitation: Invitation }) {
  const [stage, setStage] = useState<Stage>(invitation.signedInAs ? "other-account" : invitation.status);
  const [loggedOut, setLoggedOut] = useState(false);

  if (stage === "expired") return <RunOut invitation={invitation} />;
  if (stage === "used") return <AlreadyJoined invitation={invitation} />;
  if (stage === "other-account") {
    return (
      <SomeoneElse
        invitation={invitation}
        onLoggedOut={() => {
          setLoggedOut(true);
          setStage(invitation.status);
        }}
      />
    );
  }
  return <JoinForm invitation={invitation} announce={loggedOut} />;
}

const said = "mt-3 text-lg text-pretty text-ink-soft";

function RunOut({ invitation }: { invitation: Invitation }) {
  const { from, you } = invitation;
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<"asked" | "failed" | null>(null);

  async function ask() {
    setAsking(true);
    setAnswer(null);
    try {
      await askForNewInvitation(invitation.token);
      setAnswer("asked");
    } catch {
      setAnswer("failed");
    } finally {
      setAsking(false);
    }
  }

  return (
    <>
      <CardHeading as="h2">This invitation has run out</CardHeading>
      <p className={said}>
        Invitations only work for a few weeks, to keep the family space safe. {from.firstName} can send you a new one.
      </p>
      {answer !== "asked" && (
        <Button onClick={ask} loading={asking} className="mt-7 w-full cursor-pointer">
          {asking ? "Asking" : `Ask ${from.firstName} for a new one`}
        </Button>
      )}
      <p role="status" className="mt-4 text-base text-pretty empty:hidden">
        {answer === "asked" && (
          <span className="text-ink">
            We’ve let {from.firstName} know. The new invitation will come to{" "}
            <strong className="font-medium break-words">{you.email}</strong>.
          </span>
        )}
        {answer === "failed" && (
          <span className="font-medium text-danger">
            We couldn’t reach {from.firstName} just now. Please try again in a moment.
          </span>
        )}
      </p>
    </>
  );
}

function AlreadyJoined({ invitation }: { invitation: Invitation }) {
  const { family, you } = invitation;
  const remember = () => rememberEmail(you.email);
  return (
    <>
      <CardHeading as="h2">You’ve already joined</CardHeading>
      <p className={said}>This invitation was used to join the {family.name} family. Log in to see everyone.</p>
      <ButtonLink href="/login" onClick={remember} className="mt-7 w-full">
        Log in
      </ButtonLink>
      <p className="mt-4 text-center">
        <Link href="/forgot-password" onClick={remember} className={textLink}>
          Forgot password?
        </Link>
      </p>
    </>
  );
}

function SomeoneElse({ invitation, onLoggedOut }: { invitation: Invitation; onLoggedOut: () => void }) {
  const [leaving, setLeaving] = useState(false);

  async function leave() {
    setLeaving(true);
    await logOut();
    onLoggedOut();
  }

  return (
    <>
      <CardHeading as="h2">You’re logged in as someone else</CardHeading>
      <p className={said}>
        This browser is logged in as{" "}
        <strong className="font-medium break-words text-ink">{invitation.signedInAs}</strong>. The invitation is for{" "}
        <strong className="font-medium break-words text-ink">{invitation.you.email}</strong>.
      </p>
      <div className="mt-7 grid gap-3">
        <Button onClick={leave} loading={leaving} className="w-full cursor-pointer">
          {leaving ? "Logging out" : "Log out and join"}
        </Button>
        <ButtonLink href="/dashboard" variant="outline" className="w-full">
          Go to my family space
        </ButtonLink>
      </div>
    </>
  );
}

function NotFound() {
  return (
    <main className="relative z-1 grid min-h-dvh place-items-center px-5 py-20 sm:px-8">
      <Card>
        <CardHeading>We can’t find this invitation</CardHeading>
        <p className={said}>
          Open the link in your email once more. If it still doesn’t work, ask the person who invited you to send a new
          one.
        </p>
        <p className="mt-6">
          <Link href="/" className={textLink}>
            Go to the front page
          </Link>
        </p>
      </Card>
    </main>
  );
}
