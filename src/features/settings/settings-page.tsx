"use client";

import { ChevronRight } from "lucide-react";
import { Suspense, useSyncExternalStore, type ReactNode } from "react";
import { currentPersonId } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { AppPage } from "@/features/app-shell/app-page";
import { BackLink } from "@/features/app-shell/back-link";
import { FamilySettings } from "@/features/members/family-settings";
import { isFounder } from "@/features/members/members-data";
import { DownloadEverything } from "./download-everything";
import { EmailPassword } from "./email-password";
import { Leaving, phoneRow } from "./leaving";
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
 * The router changes the address without a hashchange, so the Navigation API is listened to as well,
 * read a moment later: the router changes the address while it is still drawing, when the page can't redraw.
 */
function subscribe(changed: () => void) {
  const later = () => queueMicrotask(changed);
  window.addEventListener("hashchange", changed);
  const navigation = (window as { navigation?: EventTarget }).navigation;
  navigation?.addEventListener("currententrychange", later);
  return () => {
    window.removeEventListener("hashchange", changed);
    navigation?.removeEventListener("currententrychange", later);
  };
}
const hash = () => window.location.hash.slice(1);

/**
 * One part at a time, chosen from the list beside it. On a phone the list comes first, the way a phone's own settings do:
 * a part opens on its own, with the way back to the list above it.
 */
export function SettingsPage() {
  const asked = useSyncExternalStore(subscribe, hash, () => "");
  const chosen = parts.find((part) => part.id === asked);
  const shown = chosen ?? parts[0];

  return (
    <AppPage>
      {chosen && (
        <div className="lg:hidden">
          <BackLink href="/settings">Account settings</BackLink>
        </div>
      )}
      <h1
        className={cn(
          "text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest",
          chosen && "max-lg:sr-only",
        )}
      >
        Account settings
      </h1>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:mt-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Settings" className={cn(chosen && "max-lg:hidden")}>
          <ul className="grid gap-2.5 lg:sticky lg:top-24 lg:gap-1">
            {parts.map((part) => {
              const here = part === shown;
              return (
                <li key={part.id}>
                  <a
                    href={`#${part.id}`}
                    aria-current={here ? "page" : undefined}
                    className={cn(
                      "flex min-h-13 items-center transition-colors",
                      phoneRow,
                      "max-lg:text-ink lg:rounded-md lg:px-4",
                      here
                        ? "lg:bg-sage-light lg:font-semibold lg:text-forest"
                        : "lg:text-ink-soft lg:hover:bg-linen lg:hover:text-ink",
                    )}
                  >
                    {part.label}
                    <ChevronRight aria-hidden="true" className="size-5 text-ink-soft lg:hidden" />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="min-w-0">
          {/* Read on each visit: the date of birth can't be later than today. */}
          <Suspense fallback={null}>
            <div key={shown.id} className={cn(!chosen && "max-lg:hidden")}>
              {shown.content}
            </div>
          </Suspense>
          {/* On a phone, only under the list: an open part ends with its own Save. */}
          <div className={cn(chosen && "max-lg:hidden")}>
            <Leaving />
          </div>
        </div>
      </div>
    </AppPage>
  );
}
