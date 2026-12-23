"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  /** The buttons at the bottom */
  actions?: ReactNode;
  size?: "md" | "lg";
}

/**
 * Asks one thing at a time. In the middle of the screen on a computer, rising from the bottom on a phone.
 * Closes with its button, the Escape key, or a click outside it, unless something was written in it.
 */
export function Modal({ open, onClose, title, description, children, actions, size = "md" }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const written = useRef(false);
  const id = useId();

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) {
      written.current = false;
      node.showModal();
    }
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-text` : undefined}
      onClose={(event) => {
        // The browser can say it closed a moment late, when it is already open again.
        if (!event.currentTarget.open) onClose();
      }}
      onInput={() => {
        written.current = true;
      }}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && pressedOutside.current && !written.current) onClose();
      }}
      className={cn(
        "m-auto w-[min(100%-2.5rem,var(--w))] max-h-[88dvh] overflow-hidden rounded-xl bg-paper text-ink shadow-over open:animate-rise",
        "backdrop:bg-forest-deep/45 backdrop:backdrop-blur-[3px]",
        "max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none",
        size === "lg" ? "[--w:46rem]" : "[--w:34rem]",
      )}
    >
      <div className="flex max-h-[88dvh] flex-col">
        <header className="flex items-start gap-4 p-6 pb-0 sm:p-8 sm:pb-0">
          <div className="grid min-w-0 flex-1 gap-3">
            <h2 id={`${id}-title`} className="text-2xl text-wrap">
              {title}
            </h2>
            {description && (
              <p id={`${id}-text`} className="text-ink-soft">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Close" onClick={onClose} className="-mt-2 -mr-3">
            <X />
          </IconButton>
        </header>
        {children && <div className="overflow-y-auto p-6 sm:px-8">{children}</div>}
        {actions && (
          <footer className="flex flex-col-reverse gap-3 p-6 pt-4 sm:flex-row sm:justify-end sm:p-8 sm:pt-4">
            {actions}
          </footer>
        )}
      </div>
    </dialog>
  );
}
