"use client";

import { useState } from "react";
import { resendVerification } from "./account-service";
import { AccountShell } from "./account-shell";
import type { BranchDrawings } from "./art";
import { CheckEmail } from "./check-email";
import { FamilyBranches } from "./family-branches";
import { emailError, newPasswordError } from "./rules";
import { emptyDetails, SignUpForm, type SignUpDetails } from "./sign-up-form";

const ALL_FIELDS = 6;

/** Each finished field grows one more branch of the family. */
function finished(details: SignUpDetails): number {
  return [
    details.firstName.trim().length > 1,
    details.lastName.trim().length > 1,
    !emailError(details.email),
    !newPasswordError(details.password),
    details.oldEnough,
    details.agreed,
  ].filter(Boolean).length;
}

/** The form, then the screen that sends people to their inbox. Both live at /signup. */
export function SignUp({ drawings }: { drawings: BranchDrawings }) {
  const [details, setDetails] = useState<SignUpDetails>(emptyDetails);
  const [step, setStep] = useState<"form" | "sent" | "change-email">("form");
  const sent = step === "sent";

  return (
    <AccountShell
      photo="/photos/sign-up.jpg"
      around={<FamilyBranches drawings={drawings} grown={sent ? ALL_FIELDS : finished(details)} className="fb-wide" />}
    >
      {sent ? (
        <CheckEmail
          email={details.email}
          send={resendVerification}
          onChangeEmail={() => setStep("change-email")}
          demoLink="/onboarding"
        >
          We sent a link to <strong className="font-medium break-words text-ink">{details.email}</strong>. Open it to
          confirm this email is yours, and we’ll help you set up your family space.
        </CheckEmail>
      ) : (
        <SignUpForm
          details={details}
          onChange={setDetails}
          focusEmail={step === "change-email"}
          onDone={(done) => {
            setDetails({ ...done, password: "" });
            setStep("sent");
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        />
      )}
    </AccountShell>
  );
}
