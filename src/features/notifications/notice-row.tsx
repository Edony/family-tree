"use client";

import {
  Feather,
  Heart,
  MailOpen,
  MessageCircle,
  MessageCircleQuestion,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Avatar, Button } from "@/components/ui";
import type { NoticeKind } from "@/data/mock-notifications";
import { fullName } from "@/data/mock-family";
import { cn } from "@/lib/cn";
import { markRead, stillHere, whenWords, type Told } from "./notifications";

const signs: Record<NoticeKind, LucideIcon> = {
  joined: UserPlus,
  memory: Feather,
  comment: MessageCircle,
  hearts: Heart,
  opened: MailOpen,
  left: MailOpen,
  trusted: ShieldCheck,
  report: ShieldAlert,
  asked: MessageCircleQuestion,
};

/** The face of who it is about, with a small sign of what happened. */
function Face({ notice }: { notice: Told }) {
  const Sign = signs[notice.kind];
  if (!notice.person) {
    return (
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linen text-walnut ring-1 ring-walnut/25">
        <Sign aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </span>
    );
  }
  return (
    <span className="relative shrink-0">
      <Avatar name={fullName(notice.person)} photo={notice.person.photo} size="sm" decorative />
      <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-paper text-walnut ring-1 ring-line">
        <Sign aria-hidden="true" className={cn("size-3", notice.kind === "hearts" && "fill-gold text-gold")} />
      </span>
    </span>
  );
}

/**
 * One notification: a face, a sentence about the family and when. A new one is a little darker, with a gold dot.
 * A tap marks it read and opens what it is about.
 */
export function NoticeRow({ notice, now, onGo }: { notice: Told; now: number; onGo?: () => void }) {
  const body = (
    <>
      <Face notice={notice} />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className={cn("text-[1.0625rem] leading-snug text-pretty text-ink", notice.unread && "font-semibold")}>
          {notice.text}
        </span>
        {notice.more && <span className="text-sm text-pretty text-ink-soft">{notice.more}</span>}
        <span className="text-sm text-walnut">{whenWords(notice.ago, now)}</span>
      </span>
      {notice.unread && (
        <span className="mt-2 size-2.5 shrink-0 rounded-full bg-gold">
          <span className="sr-only">New</span>
        </span>
      )}
    </>
  );

  if (notice.open) {
    return (
      <div className="grid gap-2.5 rounded-lg bg-linen/70 px-3 py-2.5 ring-1 ring-walnut/30">
        <div className="flex items-start gap-3">{body}</div>
        <Button onClick={stillHere} className="min-h-10! justify-self-start px-5! text-[0.9375rem]! sm:ml-[3.25rem]">
          I’m still here
        </Button>
      </div>
    );
  }

  if (!notice.href) return <div className="flex items-start gap-3 px-3 py-2.5">{body}</div>;
  return (
    <Link
      href={notice.href}
      onClick={() => {
        markRead(notice.id);
        onGo?.();
      }}
      className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-linen"
    >
      {body}
    </Link>
  );
}
