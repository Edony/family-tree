"use client";

import { CircleAlert, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button, PasswordInput, TextInput } from "@/components/ui";
import { adminAccount, demoAccount, memberAccount } from "@/config/demo-account";
import { signIn } from "@/data/signed-in";
import { platform } from "@/config/platform";
import { cn } from "@/lib/cn";
import { CardHeading, textLink } from "./account-parts";
import { logIn, WrongDetails } from "./account-service";
import { AccountShell } from "./account-shell";
import type { BranchDrawings } from "./art";
import { FamilyBranches } from "./family-branches";
import { rememberEmail } from "./remembered-email";
import { emailError, passwordError } from "./rules";
import { useFamilyGathering } from "./use-family-gathering";

/** Where a member lands once they are in */
const HOME = "/dashboard";

/**
 * Where the member was going, when a link sent them to log in first: `/login?next=/reveal/for-clara`
 * from the email about a memory left for them. Only a page of this site, never another address.
 */
function afterLogIn(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : HOME;
}

type Field = "email" | "password";
type Problem = "wrong" | "away" | null;

const said: Record<Exclude<Problem, null>, string> = {
  wrong: "That email and password don’t match. Please check them and try again.",
  away: "We couldn’t reach your family space just now. Nothing is wrong on your side, please try again in a moment.",
};

export function LogIn({ drawings }: { drawings: BranchDrawings }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const grown = useFamilyGathering();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState<Partial<Record<Field, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);

  const found = { email: emailError(email), password: passwordError(password) };
  const error = (field: Field) => (shown[field] ? found[field] : undefined);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setShown({ email: true, password: true });
    const first = (["email", "password"] as const).find((field) => found[field]);
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    setSending(true);
    setProblem(null);
    try {
      const { admin, who } = await logIn({ email: email.trim(), password });
      if (admin) router.push("/admin");
      else signIn(who, afterLogIn());
    } catch (reason) {
      const wrong = reason instanceof WrongDetails;
      setProblem(wrong ? "wrong" : "away");
      setSending(false);
      if (wrong) form.current?.querySelector<HTMLInputElement>("[name=password]")?.select();
    }
  }

  return (
    <AccountShell
      photo="/photos/log-in.jpg"
      around={<FamilyBranches drawings={drawings} grown={grown} className="fb-wide" />}
    >
      <CardHeading className="text-center">Welcome back to your family</CardHeading>

      {/* post: pressed before the page is ready, the browser sends the form itself, and a password must not end up in the address. */}
      <form
        ref={form}
        method="post"
        noValidate
        onSubmit={onSubmit}
        className="mt-5 grid gap-5 max-sm:short:mt-3 max-sm:short:gap-3 sm:mt-7"
      >
        <TextInput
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
          error={error("email")}
          readOnly={sending}
          onChange={(event) => {
            setEmail(event.target.value);
            setProblem(null);
          }}
          onBlur={() => email && setShown((now) => ({ ...now, email: true }))}
        />
        <PasswordInput
          label="Password"
          placeholder="Your password"
          name="password"
          autoComplete="current-password"
          maxLength={128}
          value={password}
          error={error("password")}
          readOnly={sending}
          onChange={(event) => {
            setPassword(event.target.value);
            setProblem(null);
          }}
          corner={
            <Link
              href="/forgot-password"
              onClick={() => rememberEmail(emailError(email) ? "" : email.trim())}
              // Tall enough to tap, without pushing the label away from its field.
              className={cn(textLink, "-my-3")}
            >
              Forgot password?
            </Link>
          }
        />

        <div className="grid gap-2">
          <p role="alert" className="empty:hidden flex items-start gap-2 text-base font-medium text-danger">
            {problem && (
              <>
                <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                {said[problem]}
              </>
            )}
          </p>
          <Button type="submit" loading={sending} className="w-full cursor-pointer">
            {sending ? "Logging in" : "Log in"}
          </Button>
        </div>
      </form>

      <p className="mt-5 text-center text-ink-soft max-sm:short:mt-2">
        New to {platform.name}?{" "}
        <Link href="/signup" className={textLink}>
          Create an account
        </Link>
      </p>

      {/* While there is no back end: fills in a demo account, so trying the app as its founder or as an invited member,
          or the admin area, is one tap on Log in. */}
      <div className="mt-4 grid grid-cols-3 gap-2 max-sm:short:mt-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5">
        {[
          { account: demoAccount, label: "Founder", Icon: UserRound },
          { account: memberAccount, label: "Member", Icon: UsersRound },
          { account: adminAccount, label: "Admin", Icon: ShieldCheck },
        ].map(({ account, label, Icon }) => (
          <button
            key={label}
            type="button"
            disabled={sending}
            onClick={() => {
              setEmail(account.email);
              setPassword(account.password);
              setShown({});
              setProblem(null);
              form.current?.querySelector<HTMLButtonElement>("button[type=submit]")?.focus();
            }}
            className="inline-flex min-h-tap cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-dashed border-line-strong px-5 font-medium text-forest transition-colors hover:border-forest hover:bg-ivory disabled:opacity-50 max-sm:gap-1.5 max-sm:px-2 max-sm:text-sm [&_svg]:size-5 [&_svg]:shrink-0 max-sm:[&_svg]:size-4"
          >
            <Icon aria-hidden="true" />
            {label}
            {/* On a phone there is room for the first word only */}
            <span className="max-sm:sr-only">{" demo"}</span>
          </button>
        ))}
      </div>
    </AccountShell>
  );
}
