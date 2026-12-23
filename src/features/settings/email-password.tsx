"use client";

import { Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Modal, PasswordInput, TextInput } from "@/components/ui";
import { textLink } from "@/features/account/account-parts";
import { sendResetLink } from "@/features/account/account-service";
import { PasswordStrength } from "@/features/account/password-strength";
import { emailError, newPasswordError, passwordError, repeatError } from "@/features/account/rules";
import { cn } from "@/lib/cn";
import { Section } from "./section";
import { isPassword, setEmail, setPassword, useSave, useSettings } from "./settings-store";

const WRONG = "That password isn’t right";

type Problems = Record<string, string | undefined>;

/** Whose email and password the forms change. The member's own, unless another account is given, such as an admin's. */
export interface Account {
  email: string;
  isPassword: (typed: string) => boolean;
  setEmail: (email: string) => void;
  setPassword: (next: string) => void;
}

/** Two short forms: a new email, and a new password. Both ask for the password in use, so no one else can. */
export function EmailPassword({ account }: { account?: Account }) {
  const { email } = useSettings();
  const own = account ?? { email, isPassword, setEmail, setPassword };
  const [forgot, setForgot] = useState(false);
  // A fresh popup each time it opens.
  const [round, setRound] = useState(0);
  const onForgot = () => {
    setRound((now) => now + 1);
    setForgot(true);
  };
  return (
    <Section id="email-password" title="Email and password">
      <div className="mt-6 grid max-w-2xl grid-cols-[minmax(0,1fr)] gap-10">
        <EmailForm account={own} onForgot={onForgot} />
        <hr className="border-line" />
        <PasswordForm account={own} onForgot={onForgot} />
      </div>
      <ForgotPassword key={round} open={forgot} onClose={() => setForgot(false)} email={own.email} />
    </Section>
  );
}

interface FormProps {
  account: Account;
  onForgot: () => void;
}

/** Under the password in use, on the right. */
function ForgotLink({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn(textLink, "-mb-3 cursor-pointer justify-self-end text-sm")}>
      Forgot password?
    </button>
  );
}

function EmailForm({ account, onForgot }: FormProps) {
  const { email } = account;
  const [next, setNext] = useState("");
  const [password, setTyped] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const { busy, save } = useSave();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: Problems = {
      next:
        emailError(next) ??
        (next.trim().toLowerCase() === email.toLowerCase() ? "That’s already your email" : undefined),
      password: passwordError(password),
    };
    setProblems(found);
    if (Object.values(found).some(Boolean)) return;
    await save(() => {
      if (!account.isPassword(password)) {
        setProblems({ password: WRONG });
        return false;
      }
      account.setEmail(next.trim());
      setNext("");
      setTyped("");
    }, "Check your new inbox to confirm it.");
  }

  return (
    <form method="post" noValidate onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <h3 className="text-xl text-ink">Email</h3>
      <p className="-mt-1 flex min-h-field items-center gap-3 rounded-md bg-linen px-4 text-ink">
        <Mail aria-hidden="true" className="size-5 shrink-0 text-walnut" />
        <span className="sr-only">Your email now: </span>
        <span className="min-w-0 truncate">{email}</span>
      </p>
      <TextInput
        label="New email"
        type="email"
        placeholder="name@example.com"
        autoComplete="email"
        value={next}
        onChange={(event) => {
          setNext(event.target.value);
          setProblems((now) => ({ ...now, next: undefined }));
        }}
        error={problems.next}
      />
      <div className="grid">
        <PasswordInput
          label="Your password"
          placeholder="The one you log in with"
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setTyped(event.target.value);
            setProblems((now) => ({ ...now, password: undefined }));
          }}
          error={problems.password}
        />
        <ForgotLink onClick={onForgot} />
      </div>
      <Button type="submit" loading={busy} disabled={!next && !password} className="max-sm:w-full sm:justify-self-end">
        Change email
      </Button>
    </form>
  );
}

function PasswordForm({ account, onForgot }: FormProps) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const { busy, save } = useSave();
  const forget = (field: string) => setProblems((now) => ({ ...now, [field]: undefined }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: Problems = {
      current: passwordError(current),
      next: newPasswordError(next) ?? (next === current ? "Choose one you don’t use now" : undefined),
      repeat: repeatError(next, repeat),
    };
    setProblems(found);
    if (Object.values(found).some(Boolean)) return;
    await save(() => {
      if (!account.isPassword(current)) {
        setProblems({ current: WRONG });
        return false;
      }
      account.setPassword(next);
      setCurrent("");
      setNext("");
      setRepeat("");
    }, "Your new password is saved.");
  }

  return (
    <form method="post" noValidate onSubmit={submit} className="grid gap-5">
      <h3 className="text-xl text-ink">Password</h3>
      <div className="grid">
        <PasswordInput
          label="Current password"
          placeholder="The one you log in with"
          autoComplete="current-password"
          value={current}
          onChange={(event) => {
            setCurrent(event.target.value);
            forget("current");
          }}
          error={problems.current}
        />
        <ForgotLink onClick={onForgot} />
      </div>
      <PasswordInput
        label="New password"
        placeholder="8 characters or more"
        autoComplete="new-password"
        value={next}
        onChange={(event) => {
          setNext(event.target.value);
          forget("next");
        }}
        error={problems.next}
        feedback={next && <PasswordStrength password={next} />}
      />
      <PasswordInput
        label="Repeat the new password"
        placeholder="The same again"
        autoComplete="new-password"
        value={repeat}
        onChange={(event) => {
          setRepeat(event.target.value);
          forget("repeat");
        }}
        error={problems.repeat}
      />
      <Button
        type="submit"
        loading={busy}
        disabled={!current && !next && !repeat}
        className="max-sm:w-full sm:justify-self-end"
      >
        Change password
      </Button>
    </form>
  );
}

/** Sends a link to choose a new password. Their email is there already, and they can write another. */
function ForgotPassword({ open, onClose, email }: { open: boolean; onClose: () => void; email: string }) {
  const [to, setTo] = useState(email);
  const [problem, setProblem] = useState<string>();
  const { busy, save } = useSave();

  async function send(event: FormEvent) {
    event.preventDefault();
    const found = emailError(to);
    setProblem(found);
    if (found || busy) return;
    if (await save(() => sendResetLink(to.trim()), `Check ${to.trim()} for a link to choose a new password.`))
      onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Forgot your password?"
      description="We’ll send you a link to choose a new one."
      actions={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="forgot-form" loading={busy}>
            Send link
          </Button>
        </>
      }
    >
      <form id="forgot-form" noValidate onSubmit={send}>
        <TextInput
          label="Your email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          value={to}
          readOnly={busy}
          onChange={(event) => {
            setTo(event.target.value);
            setProblem(undefined);
          }}
          error={problem}
        />
      </form>
    </Modal>
  );
}
