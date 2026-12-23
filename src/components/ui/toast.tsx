"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

type ToastTone = "success" | "info" | "error";

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
  action?: { label: string; onClick: () => void };
}

type ShowToast = (toast: Omit<ToastItem, "id">) => void;

const ToastContext = createContext<ShowToast | null>(null);

/** const toast = useToast(); toast({ tone: "success", message: "Saved." }) */
export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast needs <ToastProvider> above it");
  return show;
}

const icons = { success: CircleCheck, info: Info, error: CircleAlert };

/** Long enough to read slowly; a problem, or one with Undo, a little longer. Pointing at a message holds it. */
const STAY_MS = { success: 7000, info: 8000, error: 9000 };
/** A message with a button to press stays longer, so there is time to press it. */
const WITH_ACTION_MS = 12000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const region = useRef<HTMLDivElement>(null);

  const show = useCallback<ShowToast>((toast) => {
    const id = nextId.current++;
    // Done is done: a success takes away the warnings before it, such as "a few things are missing".
    // The same warning again takes the place of the first one.
    setToasts((all) =>
      [
        ...all.filter(
          (shown) => shown.tone !== "error" || (toast.tone !== "success" && shown.message !== toast.message),
        ),
        { ...toast, id },
      ].slice(-3),
    );
  }, []);

  const close = useCallback((id: number) => {
    setToasts((all) => all.filter((toast) => toast.id !== id));
  }, []);

  // As a popover it can sit above an open modal. One that opened later covers it, so then it is raised again.
  // While a modal is open the messages move to the top, clear of the modal's buttons; above a page's Save bar, clear of it.
  useEffect(() => {
    const node = region.current;
    if (!node?.showPopover) return;
    const shown = node.matches(":popover-open");
    const raise = shown && document.querySelector("dialog[open]") !== null;
    if (shown && (toasts.length === 0 || raise)) node.hidePopover();
    if (toasts.length > 0 && (!shown || raise)) node.showPopover();
  }, [toasts]);

  return (
    <ToastContext value={show}>
      {children}
      {/* Always on the page, so screen readers announce a message the moment it appears. */}
      <div aria-live="polite" className="sr-only">
        {toasts.at(-1)?.message}
      </div>
      <div
        ref={region}
        popover="manual"
        role="region"
        aria-label="Messages"
        className="fixed inset-x-0 top-auto bottom-0 m-auto w-full max-w-xl overflow-visible bg-transparent p-4 sm:pb-8 in-[html[data-save-bar]]:pb-[calc(10rem+env(safe-area-inset-bottom))] lg:in-[html[data-save-bar]]:pb-28 in-[html:has(dialog[open])]:top-0 in-[html:has(dialog[open])]:bottom-auto"
      >
        <div className="grid gap-3">
          {toasts.map((toast) => (
            <Toast key={toast.id} toast={toast} onClose={close} />
          ))}
        </div>
      </div>
    </ToastContext>
  );
}

function Toast({ toast, onClose }: { toast: ToastItem; onClose: (id: number) => void }) {
  const [paused, setPaused] = useState(false);
  const { id, tone, message, action } = toast;
  const Icon = icons[tone];

  // Holding the pointer over a message pauses it; letting go carries on from where it was, not from the start.
  const left = useRef(action ? WITH_ACTION_MS : STAY_MS[tone]);
  useEffect(() => {
    if (paused) return;
    const began = Date.now();
    const timer = setTimeout(() => onClose(id), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - began;
    };
  }, [paused, id, onClose]);

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "flex animate-rise items-center gap-3 rounded-lg py-2 pr-2 pl-5 shadow-over",
        tone === "error" ? "bg-danger text-paper" : "bg-forest text-on-forest",
      )}
    >
      <Icon aria-hidden="true" className={cn("size-6 shrink-0", tone !== "error" && "text-on-forest-gold")} />
      <p className="min-w-0 flex-1 py-2">{message}</p>
      {action && (
        <button
          type="button"
          onClick={() => {
            action.onClick();
            onClose(id);
          }}
          className="min-h-tap shrink-0 px-3 font-semibold underline decoration-2 underline-offset-4"
        >
          {action.label}
        </button>
      )}
      <IconButton label="Close message" tone="dark" onClick={() => onClose(id)}>
        <X />
      </IconButton>
    </div>
  );
}
