"use client";

import { CircleAlert, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button, Checkbox, PasswordInput, TextInput } from "@/components/ui";
import { CardHeading, Policy } from "@/features/account/account-parts";
import { PasswordStrength } from "@/features/account/password-strength";
import { newPasswordError } from "@/features/account/rules";
import { joinFamily, type Invitation } from "./invitation-service";

/** First steps for someone who joins a family: the step for making a family is left out. */
const ONBOARDING = "/onboarding?invited=1";

interface Details {
  firstName: string;
  lastName: string;
  password: string;
  oldEnough: boolean;
  agreed: boolean;
}

type Field = keyof Details;

const order: Field[] = ["firstName", "lastName", "password", "oldEnough", "agreed"];

function check(details: Details): Partial<Record<Field, string>> {
  return {
    firstName: details.firstName.trim() ? undefined : "Your first name, please",
    lastName: details.lastName.trim() ? undefined : "Your last name, please",
    password: newPasswordError(details.password),
    oldEnough: details.oldEnough ? undefined : "Please confirm that you are 16 or older.",
    agreed: details.agreed ? undefined : "Please agree to the Terms and Privacy policy.",
  };
}

export function JoinForm({ invitation, announce }: { invitation: Invitation; announce?: boolean }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const { you, family } = invitation;
  const [details, setDetails] = useState<Details>({
    firstName: you.firstName,
    lastName: you.lastName,
    password: "",
    oldEnough: false,
    agreed: false,
  });
  const [shown, setShown] = useState<Partial<Record<Field, boolean>>>({});
  const [joining, setJoining] = useState(false);
  const [failed, setFailed] = useState(false);

  const found = check(details);
  const error = (field: Field) => (shown[field] ? found[field] : undefined);

  function change<F extends Field>(field: F, value: Details[F]) {
    setDetails((now) => ({ ...now, [field]: value }));
    setFailed(false);
  }

  function text(field: "firstName" | "lastName" | "password") {
    return {
      name: field,
      value: details[field],
      error: error(field),
      readOnly: joining,
      onChange: (event: { target: { value: string } }) => change(field, event.target.value),
      onBlur: () => setShown((now) => ({ ...now, [field]: true })),
    };
  }

  function tick(field: "oldEnough" | "agreed") {
    return {
      name: field,
      checked: details[field],
      error: error(field),
      required: true,
      onChange: (event: { target: { checked: boolean } }) => !joining && change(field, event.target.checked),
    };
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (joining) return;
    setShown(Object.fromEntries(order.map((field) => [field, true])));
    const first = order.find((field) => found[field]);
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    setJoining(true);
    setFailed(false);
    try {
      await joinFamily({
        token: invitation.token,
        firstName: details.firstName.trim(),
        lastName: details.lastName.trim(),
        password: details.password,
      });
      router.push(ONBOARDING);
    } catch {
      setFailed(true);
      setJoining(false);
    }
  }

  return (
    <>
      <CardHeading as="h2" announce={announce}>
        Come in, {you.firstName}
      </CardHeading>
      <p className="mt-2 text-lg text-pretty text-ink-soft">Check your name and choose a password.</p>

      <form ref={form} method="post" noValidate onSubmit={onSubmit} className="mt-6 grid gap-5 lg:mt-5 lg:gap-4">
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
          <TextInput
            label="First name"
            placeholder="e.g. Clara"
            autoComplete="given-name"
            maxLength={60}
            {...text("firstName")}
          />
          <TextInput
            label="Last name"
            placeholder="e.g. Bennett"
            autoComplete="family-name"
            maxLength={60}
            {...text("lastName")}
          />
        </div>
        {/* Lets a password manager save the new password under the right email. */}
        <input type="email" name="username" autoComplete="username" value={you.email} readOnly hidden />
        <PasswordInput
          label="Choose a password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          maxLength={128}
          corner={error("password") ? undefined : <PasswordStrength password={details.password} />}
          {...text("password")}
        />
        <div className="grid">
          <Checkbox label="I am 16 or older." {...tick("oldEnough")} />
          <Checkbox
            label={
              <>
                I agree to the <Policy href="/terms">Terms</Policy> and <Policy href="/privacy">Privacy policy</Policy>
              </>
            }
            {...tick("agreed")}
          />
          <p role="alert" className="mt-1 flex items-start gap-2 text-base font-medium text-danger empty:hidden">
            {failed && (
              <>
                <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                We couldn’t let you in just now. Nothing is lost, please try again in a moment.
              </>
            )}
          </p>
        </div>

        <Button type="submit" loading={joining} className="w-full cursor-pointer">
          {joining ? "Opening the door" : "Join my family"}
        </Button>
      </form>

      <div className="mt-6 grid gap-2 border-t border-line pt-5 text-ink-soft lg:mt-5 lg:pt-4">
        <p>
          You’ll log in with <strong className="font-medium break-words text-ink">{you.email}</strong>.
        </p>
        <p className="flex items-start gap-2.5">
          <LockKeyhole aria-hidden="true" className="mt-0.75 size-4.5 shrink-0 text-forest" />
          Private to the {family.name} family. Nobody joins without an invitation.
        </p>
      </div>
    </>
  );
}
