"use client";

import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Checkbox, PasswordInput, TextInput } from "@/components/ui";
import { Policy, textLink } from "./account-parts";
import { createAccount } from "./account-service";
import { PasswordStrength } from "./password-strength";
import { emailError, newPasswordError } from "./rules";

export interface SignUpDetails {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  oldEnough: boolean;
  agreed: boolean;
}

export const emptyDetails: SignUpDetails = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  oldEnough: false,
  agreed: false,
};

type Field = keyof SignUpDetails;
type Errors = Partial<Record<Field, string>>;

function check(details: SignUpDetails): Errors {
  return {
    firstName: details.firstName.trim() ? undefined : "First name, please",
    lastName: details.lastName.trim() ? undefined : "Last name, please",
    email: emailError(details.email),
    password: newPasswordError(details.password),
    oldEnough: details.oldEnough ? undefined : "Please confirm that you are 16 or older.",
    agreed: details.agreed ? undefined : "Please agree to the Terms and Privacy policy.",
  };
}

const order: Field[] = ["firstName", "lastName", "email", "password", "oldEnough", "agreed"];

interface SignUpFormProps {
  details: SignUpDetails;
  onChange: (details: SignUpDetails) => void;
  /** Coming back to change the email */
  focusEmail?: boolean;
  onDone: (details: SignUpDetails) => void;
}

export function SignUpForm({ details, onChange, focusEmail, onDone }: SignUpFormProps) {
  const form = useRef<HTMLFormElement>(null);
  /** Fields whose mistakes may be shown: not before someone has finished with them. */
  const [shown, setShown] = useState<Partial<Record<Field, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const found = check(details);
  const error = (field: Field) => (shown[field] ? found[field] : undefined);

  useEffect(() => {
    if (focusEmail) form.current?.querySelector<HTMLInputElement>("[name=email]")?.focus();
  }, [focusEmail]);

  function change<F extends Field>(field: F, value: SignUpDetails[F]) {
    onChange({ ...details, [field]: value });
    setFailed(false);
  }

  function text(field: "firstName" | "lastName" | "email" | "password") {
    return {
      name: field,
      value: details[field],
      error: error(field),
      readOnly: sending,
      onChange: (event: { target: { value: string } }) => change(field, event.target.value),
      // An empty field is left alone until the button is pressed.
      onBlur: () => details[field] && setShown((now) => ({ ...now, [field]: true })),
    };
  }

  function tick(field: "oldEnough" | "agreed") {
    return {
      name: field,
      checked: details[field],
      error: error(field),
      required: true,
      compact: true,
      onChange: (event: { target: { checked: boolean } }) => !sending && change(field, event.target.checked),
    };
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setShown(Object.fromEntries(order.map((field) => [field, true])));
    const first = order.find((field) => found[field]);
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    const ready = {
      ...details,
      firstName: details.firstName.trim(),
      lastName: details.lastName.trim(),
      email: details.email.trim(),
    };
    setSending(true);
    setFailed(false);
    try {
      const { firstName, lastName, email, password } = ready;
      await createAccount({ firstName, lastName, email, password });
      onDone(ready);
    } catch {
      setFailed(true);
      setSending(false);
    }
  }

  const lastName = details.lastName.trim();
  const unticked = error("oldEnough") ?? error("agreed");
  const message = failed
    ? "We couldn’t create your account just now. Nothing is lost, please try again."
    : unticked && error("oldEnough") && error("agreed")
      ? "Please tick both boxes to go on."
      : unticked;

  return (
    <>
      <h1 className="text-[clamp(1.75rem,7.5vw,2.625rem)] leading-tight font-light text-forest">
        Start your family space
      </h1>
      <p className="mt-1 text-base leading-snug text-ink-soft max-sm:text-[0.9375rem] max-sm:short:hidden">
        {lastName.length > 1 && [...lastName].length < 21
          ? `The ${lastName} family story starts here.`
          : "Every family story starts with someone."}
      </p>

      <form
        ref={form}
        method="post"
        noValidate
        onSubmit={onSubmit}
        className="mt-4 grid gap-5 max-sm:short:mt-3 max-sm:short:gap-3 short:sm:mt-3"
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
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
        <TextInput
          label="Email"
          placeholder="name@example.com"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          {...text("email")}
        />
        <PasswordInput
          label="Password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          maxLength={128}
          corner={<PasswordStrength password={details.password} />}
          {...text("password")}
        />
        <div className="-mb-2 grid">
          <Checkbox
            label="I am 16 or older. Children are added by their parents."
            className="text-sm max-sm:text-[0.8125rem] [&>label]:min-h-0 [&>label]:py-1.5"
            {...tick("oldEnough")}
          />
          <Checkbox
            className="text-sm max-sm:text-[0.8125rem] [&>label]:min-h-0 [&>label]:py-1.5"
            label={
              <>
                I agree to the <Policy href="/terms">Terms</Policy> and <Policy href="/privacy">Privacy policy</Policy>
              </>
            }
            {...tick("agreed")}
          />
          <p role="alert" className="flex min-h-6 items-start gap-1.5 text-sm font-medium text-danger">
            {message && (
              <>
                <CircleAlert aria-hidden="true" className="mt-0.75 size-4.5 shrink-0" />
                {message}
              </>
            )}
          </p>
        </div>

        <Button type="submit" loading={sending} className="w-full cursor-pointer">
          {sending ? "Creating your account" : "Create my account"}
        </Button>
      </form>

      <p className="mt-5 text-center text-ink-soft max-sm:short:mt-2">
        Already have an account?{" "}
        <Link href="/login" className={textLink}>
          Log in
        </Link>
      </p>
    </>
  );
}
