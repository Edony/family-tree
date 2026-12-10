"use client";

import { Suspense, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { currentPersonId } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { AppPage } from "@/features/app-shell/app-page";
import { FamilySettings } from "@/features/members/family-settings";
import { isFounder } from "@/features/members/members-data";
import { DownloadEverything } from "./download-everything";
import { EmailPassword } from "./email-password";
import { Leaving } from "./leaving";
import { MyProfileSection } from "./my-profile-section";
import { Notifications } from "./notifications";
import { TextSize } from "./text-size";
import { TrustedContacts } from "./trusted-contacts";

interface Part {
  id: string;
  label: string;
  content: ReactNode;
}

const parts: Part[] = [
  { id: "my-profile", label: "My profile", content: <MyProfileSection /> },
  { id: "email-password", label: "Email and password", content: <EmailPassword /> },
  { id: "notifications", label: "Notifications", content: <Notifications /> },
  { id: "trusted-contacts", label: "Trusted contacts", content: <TrustedContacts /> },
  { id: "text-size", label: "Text size", content: <TextSize /> },
  { id: "download", label: "Download everything", content: <DownloadEverything /> },
  ...(isFounder(currentPersonId) ? [{ id: "family", label: "Your family", content: <FamilySettings /> }] : []),
];

/**
 * The part of the page in the address, such as #trusted-contacts, so every part can be linked to.
 * The router changes the address without a hashchange, so the Navigation API is listened to as well.
 */
function subscribe(changed: () => void) {
  window.addEventListener("hashchange", changed);
  const navigation = (window as { navigation?: EventTarget }).navigation;
  navigation?.addEventListener("currententrychange", changed);
  return () => {
    window.removeEventListener("hashchange", changed);
    navigation?.removeEventListener("currententrychange", changed);
  };
}
const hash = () => window.location.hash.slice(1);

/** One part at a time, chosen from the list beside it, or from the tabs above it on a phone. */
export function SettingsPage() {
  const asked = useSyncExternalStore(subscribe, hash, () => "");
  const shown = parts.find((part) => part.id === asked) ?? parts[0];
  const list = useRef<HTMLUListElement>(null);

  // On a phone the tabs scroll sideways: keep the one shown in sight, without moving the page.
  useEffect(() => {
    const row = list.current;
    const tab = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && tab && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2 });
    }
  }, [shown.id]);

  return (
    <AppPage>
      <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest">Account settings</h1>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:mt-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Settings">
          <ul
            ref={list}
            className="relative flex gap-1 overflow-x-auto border-b-2 border-line [scrollbar-width:none] max-lg:-mx-5 max-lg:px-5 sm:max-lg:-mx-8 sm:max-lg:px-8 lg:sticky lg:top-24 lg:grid lg:gap-1 lg:border-0"
          >
            {parts.map((part) => {
              const here = part === shown;
              return (
                <li key={part.id} className="shrink-0">
                  <a
                    href={`#${part.id}`}
                    aria-current={here ? "page" : undefined}
                    className={cn(
                      "flex min-h-13 items-center whitespace-nowrap transition-colors",
                      "max-lg:rounded-t-md max-lg:border-b-4 max-lg:px-4",
                      "lg:rounded-md lg:px-4",
                      here
                        ? "font-semibold text-forest max-lg:border-gold lg:bg-sage-light"
                        : "text-ink-soft hover:text-ink max-lg:border-transparent max-lg:hover:border-line lg:hover:bg-linen",
                    )}
                  >
                    {part.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="min-w-0">
          {/* Read on each visit: the date of birth can't be later than today. */}
          <Suspense fallback={null}>
            <div key={shown.id}>{shown.content}</div>
          </Suspense>
          <Leaving />
        </div>
      </div>
    </AppPage>
  );
}
