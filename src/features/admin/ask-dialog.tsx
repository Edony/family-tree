"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button, Modal, useToast } from "@/components/ui";
import { aMoment } from "@/lib/a-moment";

/**
 * Every question the admin area asks before it does something: what will happen, what to fill in if anything,
 * and one button that says what it does. It waits a moment like a real request, then says it is done.
 * `check` returns false to stop, after showing what is missing; `act` does the change.
 */
export function AskDialog({
  title,
  description,
  action,
  danger = false,
  done,
  check = () => true,
  act,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  /** The button's words, such as "Suspend" */
  action: string;
  danger?: boolean;
  /** What the toast says afterwards */
  done: string;
  check?: () => boolean;
  act: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!check()) return;
    setBusy(true);
    await aMoment();
    act();
    toast({ tone: "success", message: done });
    onClose();
  }

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title={title}
      description={description}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant={danger ? "danger" : "primary"} loading={busy} onClick={() => submit()}>
            {action}
          </Button>
        </>
      }
    >
      {children && (
        <form noValidate onSubmit={submit} className="grid gap-5">
          {children}
          <button type="submit" hidden />
        </form>
      )}
    </Modal>
  );
}
