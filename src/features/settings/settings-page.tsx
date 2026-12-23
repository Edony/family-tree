"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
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
 * One part at a time, chosen from the list beside it. On a phone the list comes first, the way a phone's own settings do:
 * a part opens on its own, with the way back to the list above it. The part is in the address, such as
 * ?show=trusted-contacts, so every part can be linked to.
 */
export function SettingsPage() {
  return (
    <Suspense fallback={<Parts asked={null} />}>
      <AskedPart />
    </Suspense>
  );
}

function AskedPart() {
  return <Parts asked={useSearchParams().get("show")} />;
}

function Parts({ asked }: { asked: string | null }) {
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
        <div className={cn(chosen && "max-lg:hidden")}>
          <div className="lg:sticky lg:top-24">
            <nav aria-label="Settings">
              <ul className="grid gap-2.5 lg:gap-1">
                {parts.map((part) => {
                  const here = part === shown;
                  return (
                    <li key={part.id}>
                      <Link
                        href={`/settings?show=${part.id}`}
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
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <Leaving />
          </div>
        </div>
        <div className={cn("min-w-0", !chosen && "max-lg:hidden")}>
          {/* Read on each visit: the date of birth can't be later than today. */}
          <Suspense fallback={null}>
            <div key={shown.id}>{shown.content}</div>
          </Suspense>
        </div>
      </div>
    </AppPage>
  );
}
