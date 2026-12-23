"use client";

import { Ellipsis, EllipsisVertical, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { menuPanel, menuRow } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface Action {
  label: string;
  Icon: LucideIcon;
  onSelect: () => void;
  /** A few words under the label, on what it means */
  note?: string;
  /** Can't be undone: drawn in red, and last */
  danger?: boolean;
  /** Why it can't be done now; it is then shown, but can't be chosen */
  blocked?: string;
}

/** Room the panel needs below the button; with less, it opens upwards. */
const ROOM = 340;

/**
 * "More": the rest of what can be done with a person or a family, in the same panel as every list in the app.
 * `inRow` is the small one at the end of a table row. A table can scroll sideways, which would cut the panel off,
 * so there it is placed on the screen itself, beside the button.
 */
export function ActionsMenu({ label, actions, inRow = false }: { label: string; actions: Action[]; inRow?: boolean }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<CSSProperties>();
  const holder = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    }
    function onOutside(event: Event) {
      if (!holder.current?.contains(event.target as Node)) setOpen(false);
    }
    const close = () => setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    if (inRow) {
      window.addEventListener("scroll", close, true);
      window.addEventListener("resize", close);
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open, inRow]);

  function toggle() {
    if (!open && inRow && opener.current) {
      const box = opener.current.getBoundingClientRect();
      const right = window.innerWidth - box.right;
      setPlace(
        window.innerHeight - box.bottom < ROOM
          ? { position: "fixed", right, bottom: window.innerHeight - box.top, marginBottom: "0.5rem" }
          : { position: "fixed", right, top: box.bottom },
      );
    }
    setOpen(!open);
  }

  return (
    <div ref={holder} className={cn("relative", open && "z-30", inRow && "flex justify-end")}>
      <button
        ref={opener}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={toggle}
        className={cn(
          "grid cursor-pointer place-items-center rounded-full text-forest transition-colors",
          inRow
            ? "size-11 hover:bg-linen aria-expanded:bg-linen [&_svg]:size-5"
            : "size-13 border-2 border-line-strong bg-paper hover:border-forest aria-expanded:border-forest [&_svg]:size-6",
        )}
      >
        {inRow ? <EllipsisVertical aria-hidden="true" /> : <Ellipsis aria-hidden="true" />}
        <span className="sr-only">{label}</span>
      </button>
      <ul
        id={`${id}-menu`}
        data-menu
        hidden={!open}
        style={inRow ? place : undefined}
        className={cn(menuPanel, "top-full right-0 w-76 text-left")}
      >
        {actions.map(({ label: words, Icon, onSelect, note, danger, blocked }) => (
          <li key={words} className={cn(danger && "mt-1 border-t border-line pt-1")}>
            <button
              type="button"
              disabled={Boolean(blocked)}
              onClick={() => {
                setOpen(false);
                onSelect();
              }}
              className={cn(
                menuRow,
                "[&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-walnut",
                (note || blocked) && "py-2",
                danger && "text-danger! hover:bg-danger-soft! [&_svg]:text-danger!",
                blocked && "cursor-not-allowed text-ink-faint hover:bg-transparent [&_svg]:text-ink-faint",
              )}
            >
              <Icon aria-hidden="true" />
              <span className="grid leading-snug">
                {words}
                {(blocked ?? note) && <span className="text-sm text-ink-soft">{blocked ?? note}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
