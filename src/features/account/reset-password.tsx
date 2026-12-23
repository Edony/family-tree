"use client";

import { CircleAlert } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useRef, useState, type FormEvent } from "react";
import { Button, ButtonLink, PasswordInput } from "@/components/ui";
import { BackToLogIn, CardHeading } from "./account-parts";
import { LinkExpired, resetLinkWorks, saveNewPassword } from "./account-service";
import { AccountShell } from "./account-shell";
import type { BranchDrawings } from "./art";
import { FamilyBranches } from "./family-branches";
import { PasswordStrength } from "./password-strength";
import { newPasswordError, repeatError } from "./rules";
import { useFamilyGathering } from "./use-family-gathering";

/** Opened from the link in the email. The link carries its token in the address. */
export function ResetPassword({ drawings }: { drawings: BranchDrawings }) {
  const grown = useFamilyGathering();
  return (
    <AccountShell around={<FamilyBranches drawings={drawings} grown={grown} />}>
      <Suspense fallback={<div className="min-h-96" />}>
        <FromTheLink />
      </Suspense>
    </AccountShell>
  );
}

type Stage = "choosing" | "saved" | "expired";

function FromTheLink() {
  const token = useSearchParams().get("token");
  const [stage, setStage] = useState<Stage>("choosing");

  if (stage === "saved") return <Saved />;
  if (stage === "expired" || !resetLinkWorks(token)) return <NoLongerWorks announce={stage === "expired"} />;
  return <ChooseNew token={token} onDone={setStage} />;
}

type Field = "password" | "repeat";

function ChooseNew({ token, onDone }: { token: string; onDone: (stage: Stage) => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [shown, setShown] = useState<Partial<Record<Field, boolean>>>({});
  const [saving, setSaving] = useState(false);
  const [away, setAway] = useState(false);

  const found = { password: newPasswordError(password), repeat: repeatError(password, repeat) };
  const error = (field: Field) => (shown[field] ? found[field] : undefined);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setShown({ password: true, repeat: true });
    const first = (["password", "repeat"] as const).find((field) => found[field]);
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    setSaving(true);
    setAway(false);
    try {
      await saveNewPassword({ token, password });
      onDone("saved");
    } catch (reason) {
      if (reason instanceof LinkExpired) return onDone("expired");
      setAway(true);
      setSaving(false);
    }
  }

  return (
    <>
      <CardHeading>Choose a new password</CardHeading>
      <p className="mt-3 text-lg text-pretty text-ink-soft">
        Pick one you’ll remember. Then you’re back with your family.
      </p>

      <form
        ref={form}
        method="post"
        noValidate
        onSubmit={onSubmit}
        className="mt-6 grid gap-5 max-sm:short:mt-4 max-sm:short:gap-3 sm:mt-7"
      >
        <PasswordInput
          label="New password"
          placeholder="At least 8 characters"
          name="password"
          autoComplete="new-password"
          maxLength={128}
          value={password}
          error={error("password")}
          readOnly={saving}
          corner={error("password") ? undefined : <PasswordStrength password={password} />}
          onChange={(event) => {
            setPassword(event.target.value);
            setAway(false);
          }}
          onBlur={() => password && setShown((now) => ({ ...now, password: true }))}
        />
        <PasswordInput
          label="Type it again"
          placeholder="The same password again"
          name="repeat"
          autoComplete="new-password"
          maxLength={128}
          value={repeat}
          error={error("repeat")}
          readOnly={saving}
          onChange={(event) => {
            setRepeat(event.target.value);
            setAway(false);
          }}
          onBlur={() => repeat && setShown((now) => ({ ...now, repeat: true }))}
        />

        <div className="grid gap-2">
          <p role="alert" className="empty:hidden flex items-start gap-2 text-base font-medium text-danger">
            {away && (
              <>
                <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                We couldn’t save it just now. Nothing is wrong on your side, please try again in a moment.
              </>
            )}
          </p>
          <Button type="submit" loading={saving} className="w-full cursor-pointer">
            {saving ? "Saving" : "Save new password"}
          </Button>
        </div>
      </form>
      <BackToLogIn />
    </>
  );
}

function Saved() {
  return (
    <>
      <CardHeading announce>Your new password is saved</CardHeading>
      <p className="mt-4 text-lg text-pretty text-ink-soft">
        From now on, use it to log in. Your family is waiting for you.
      </p>
      <ButtonLink href="/login" className="mt-7 w-full">
        Log in
      </ButtonLink>
    </>
  );
}

function NoLongerWorks({ announce }: { announce: boolean }) {
  return (
    <>
      <CardHeading announce={announce}>This link no longer works</CardHeading>
      <p className="mt-4 text-lg text-pretty text-ink-soft">
        For your safety, each link works only once and only for a short time. Ask for a new one and we’ll send it right
        away.
      </p>
      <ButtonLink href="/forgot-password" className="mt-7 w-full">
        Send me a new link
      </ButtonLink>
      <BackToLogIn />
    </>
  );
}
