"use client";

import { CircleAlert } from "lucide-react";
import { Suspense, use, useEffect, useRef, useState, type FormEvent } from "react";
import { browser } from "react-dom";
import { Button, TextInput } from "@/components/ui";
import { BackToLogIn, CardHeading } from "./account-parts";
import { sendResetLink } from "./account-service";
import { AccountShell } from "./account-shell";
import type { BranchDrawings } from "./art";
import { CheckEmail } from "./check-email";
import { FamilyBranches } from "./family-branches";
import { rememberEmail, rememberedEmail } from "./remembered-email";
import { emailError } from "./rules";
import { useFamilyGathering } from "./use-family-gathering";

export function ForgotPassword({ drawings }: { drawings: BranchDrawings }) {
  const grown = useFamilyGathering();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [again, setAgain] = useState(false);

  return (
    <AccountShell around={<FamilyBranches drawings={drawings} grown={grown} />}>
      {sentTo ? (
        <CheckEmail
          email={sentTo}
          send={sendResetLink}
          demoLink="/reset-password?token=demo"
          onChangeEmail={() => {
            setAgain(true);
            setSentTo(null);
          }}
        >
          If <strong className="font-medium break-words text-ink">{sentTo}</strong> belongs to a family space, we’ve
          sent it a link to choose a new password.
        </CheckEmail>
      ) : (
        <Suspense fallback={<AskForLink start="" onSent={setSentTo} />}>
          <WithRememberedEmail again={again} onSent={setSentTo} />
        </Suspense>
      )}
      <BackToLogIn />
    </AccountShell>
  );
}

interface AskForLinkProps {
  start: string;
  /** Came back to use a different email: start in the field */
  again?: boolean;
  onSent: (email: string) => void;
}

/** The email typed on Log in lives in this browser tab only, so the server shows the empty form first. */
function WithRememberedEmail(props: Omit<AskForLinkProps, "start">) {
  use(browser("The email typed on Log in is kept in this browser tab only."));
  return <AskForLink start={rememberedEmail()} {...props} />;
}

function AskForLink({ start, again, onSent }: AskForLinkProps) {
  const field = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState(start);
  const [shown, setShown] = useState(false);
  const [sending, setSending] = useState(false);
  const [away, setAway] = useState(false);
  const error = shown ? emailError(email) : undefined;

  useEffect(() => {
    if (again) field.current?.select();
  }, [again]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setShown(true);
    if (emailError(email)) {
      field.current?.focus();
      return;
    }
    const clean = email.trim();
    setSending(true);
    setAway(false);
    try {
      await sendResetLink(clean);
      rememberEmail(clean);
      onSent(clean);
    } catch {
      setAway(true);
      setSending(false);
    }
  }

  return (
    <>
      <CardHeading>Forgot your password?</CardHeading>
      <p className="mt-3 text-lg text-pretty text-ink-soft">
        It happens to all of us. Type your email and we’ll send you a link to choose a new one.
      </p>

      <form method="post" noValidate onSubmit={onSubmit} className="mt-6 grid gap-5 max-sm:short:mt-4 sm:mt-7">
        <TextInput
          ref={field}
          label="Email"
          placeholder="name@example.com"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          value={email}
          error={error}
          readOnly={sending}
          onChange={(event) => {
            setEmail(event.target.value);
            setAway(false);
          }}
          onBlur={() => email && setShown(true)}
        />
        <div className="grid gap-2">
          <p role="alert" className="empty:hidden flex items-start gap-2 text-base font-medium text-danger">
            {away && (
              <>
                <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                We couldn’t send the link just now. Nothing is wrong on your side, please try again in a moment.
              </>
            )}
          </p>
          <Button type="submit" loading={sending} className="w-full cursor-pointer">
            {sending ? "Sending" : "Send reset link"}
          </Button>
        </div>
      </form>
    </>
  );
}
