"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Check, CircleAlert, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FieldProps {
  label: string;
  /** A short line under the label that helps before typing */
  hint?: string;
  /** Says what is wrong and how to put it right */
  error?: string;
  /** Adds "(optional)". Fields are required unless this is set. */
  optional?: boolean;
}

interface ShellProps extends FieldProps {
  id: string;
  className?: string;
  /** Sits across from the label */
  aside?: ReactNode;
  children: ReactNode;
}

export function Shell({ id, label, hint, error, optional, className, aside, children }: ShellProps) {
  const named = (
    <label id={`${id}-label`} htmlFor={id} className="font-medium text-ink">
      {label}
      {optional && <span className="font-normal text-ink-soft"> (optional)</span>}
    </label>
  );
  return (
    <div className={cn("grid min-w-0 content-start gap-2", className)}>
      {aside ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          {named}
          {aside}
        </div>
      ) : (
        named
      )}
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      {children}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex gap-2 text-sm font-medium text-danger max-sm:gap-1 max-sm:text-[0.875rem]">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 max-sm:size-4.5" />
      {children}
    </p>
  );
}

export function described(id: string, hint?: string, error?: string): string | undefined {
  return cn(hint && `${id}-hint`, error && `${id}-error`) || undefined;
}

/** Every field in the app looks the same: one height, one corner. */
export const control =
  "block min-h-field w-full min-w-0 rounded-md border-2 bg-paper px-4 py-3 text-base text-ink " +
  "placeholder:text-ink-faint transition-[border-color,box-shadow] " +
  // In focus: the border turns forest with a soft halo, in place of the heavy outline used elsewhere.
  "focus-visible:outline-none focus-visible:border-forest focus-visible:ring-4 focus-visible:ring-forest/10 " +
  "disabled:border-line disabled:bg-linen disabled:text-ink-faint";

export function border(error?: string): string {
  return error
    ? "border-danger focus-visible:border-danger focus-visible:ring-danger/10"
    : "border-line-strong enabled:hover:border-forest";
}

type InputProps = FieldProps & Omit<ComponentProps<"input">, "id">;

export function TextInput({ label, hint, error, optional, className, type = "text", ...rest }: InputProps) {
  const id = useId();
  return (
    <Shell {...{ id, label, hint, error, optional, className }}>
      <input
        {...rest}
        id={id}
        type={type}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={described(id, hint, error)}
        className={cn(control, border(error))}
      />
    </Shell>
  );
}

interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** Answers while someone types. A mistake takes its place. */
  feedback?: ReactNode;
  /** Sits across from the label, such as a way to a forgotten password. */
  corner?: ReactNode;
}

/** A password that can be shown, so it can be checked before it is sent. */
export function PasswordInput({
  label,
  hint,
  error,
  optional,
  className,
  feedback,
  corner,
  ...rest
}: PasswordInputProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const answer = feedback && !error ? <div id={`${id}-feedback`}>{feedback}</div> : null;
  return (
    <Shell {...{ id, label, hint, error, optional, className }} aside={corner}>
      <span className="relative block">
        <input
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...rest}
          id={id}
          type={shown ? "text" : "password"}
          required={!optional}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(described(id, hint, error), answer ? `${id}-feedback` : null) || undefined}
          className={cn(control, border(error), "pr-14")}
        />
        <button
          type="button"
          aria-controls={id}
          aria-label={shown ? "Hide password" : "Show password"}
          onClick={() => setShown(!shown)}
          className="absolute inset-y-0 right-0 grid w-13 cursor-pointer place-items-center rounded-md text-ink-soft transition-colors hover:text-forest [&_svg]:size-5.5"
        >
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </span>
      {answer}
    </Shell>
  );
}

type TextAreaProps = FieldProps & Omit<ComponentProps<"textarea">, "id">;

export function TextArea({ label, hint, error, optional, className, rows = 5, ...rest }: TextAreaProps) {
  const id = useId();
  return (
    <Shell {...{ id, label, hint, error, optional, className }}>
      <textarea
        {...rest}
        id={id}
        rows={rows}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={described(id, hint, error)}
        className={cn(control, border(error), "resize-y")}
      />
    </Shell>
  );
}

interface CheckboxProps extends Omit<ComponentProps<"input">, "id" | "type"> {
  label: ReactNode;
  hint?: string;
  error?: string;
  /** Keeps its height: the mistake shows on the box and is read aloud, and the form says it in words nearby. */
  compact?: boolean;
}

/** The whole row can be tapped, not only the box. */
export function Checkbox({ label, hint, error, compact, className, disabled, ...rest }: CheckboxProps) {
  const id = useId();
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn(
          "flex min-h-tap gap-3 py-2",
          compact && "items-center py-1",
          disabled && "cursor-not-allowed text-ink-faint",
        )}
      >
        <span className={cn("relative grid size-6 shrink-0 place-items-center", !compact && "mt-0.5")}>
          <input
            {...rest}
            id={id}
            type="checkbox"
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={described(id, hint, error)}
            className={cn(
              "peer size-5 appearance-none rounded-[0.3rem] border-2 bg-paper transition-colors checked:border-forest checked:bg-forest disabled:border-line disabled:bg-linen disabled:checked:bg-ink-faint",
              border(error),
            )}
          />
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className="pointer-events-none absolute size-3.5 text-paper opacity-0 peer-checked:opacity-100"
          />
        </span>
        <span className="grid gap-0.5">
          <span>{label}</span>
          {hint && (
            <span id={`${id}-hint`} className="text-sm text-ink-soft">
              {hint}
            </span>
          )}
        </span>
      </label>
      {error && !compact && <FieldError id={`${id}-error`}>{error}</FieldError>}
      {error && compact && (
        <span id={`${id}-error`} className="sr-only">
          {error}
        </span>
      )}
    </div>
  );
}
