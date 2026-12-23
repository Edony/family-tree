"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "./button";
import { Modal } from "./modal";

/** Closing or reloading the page while something is not yet saved: the browser asks first. */
export function useAskOnReload(unsaved: () => boolean) {
  const onLeave = useEffectEvent((event: BeforeUnloadEvent) => {
    if (unsaved()) event.preventDefault();
  });
  useEffect(() => {
    const listener = (event: BeforeUnloadEvent) => onLeave(event);
    window.addEventListener("beforeunload", listener);
    return () => window.removeEventListener("beforeunload", listener);
  }, []);
}

/**
 * Leaving with changes not yet saved asks first: on closing or reloading, on a link to another page, and on anything
 * marked `data-leaves`. Only while the page is shown: one left behind stays mounted but hidden, and its effects are
 * stopped.
 */
export function AskBeforeLeaving({ unsaved, onLeave }: { unsaved: () => boolean; onLeave?: () => void }) {
  // What was pressed waits here until the member says to leave.
  const [leaving, setLeaving] = useState<HTMLElement | null>(null);
  const agreed = useRef(false);
  useAskOnReload(unsaved);

  const onClick = useEffectEvent((event: MouseEvent) => {
    if (agreed.current || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const target = event.target as Element;
    const link = target.closest<HTMLAnchorElement>("a[href]");
    const marked = target.closest<HTMLElement>("[data-leaves]");
    const away =
      link &&
      link.target !== "_blank" &&
      link.origin === window.location.origin &&
      link.pathname + link.search !== window.location.pathname + window.location.search;
    if ((!away && !marked) || !unsaved()) return;
    event.preventDefault();
    event.stopPropagation();
    setLeaving(marked ?? link);
  });
  useEffect(() => {
    const listener = (event: MouseEvent) => onClick(event);
    document.addEventListener("click", listener, true);
    return () => document.removeEventListener("click", listener, true);
  }, []);

  function leave() {
    const to = leaving;
    setLeaving(null);
    onLeave?.();
    // Followed as it was pressed, without asking again.
    agreed.current = true;
    to?.click();
    agreed.current = false;
  }

  return (
    <Modal
      open={leaving !== null}
      onClose={() => setLeaving(null)}
      title="Leave without saving?"
      description="What you changed here will be lost."
      actions={
        <>
          <Button variant="outline" onClick={() => setLeaving(null)}>
            Keep editing
          </Button>
          <Button onClick={leave}>Leave</Button>
        </>
      }
    />
  );
}
