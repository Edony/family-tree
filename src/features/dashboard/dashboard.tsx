"use client";

import { ImagePlus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { boxHover, ButtonLink } from "@/components/ui";
import { ADD_MEMORY } from "@/features/app-shell/places";
import { cn } from "@/lib/cn";
import { formatWhen } from "@/lib/dates";
import { useMe } from "@/features/members/members-store";
import { WaitingLine } from "@/features/letters/waiting-line";
import { ComingUp, ComingUpWaiting, OnThisDay, PartOfDay, StoryPrompt } from "./dashboard-today";
import { SectionHead } from "./section-head";
import { WelcomeTour } from "./welcome-tour";
import { familyFigures, recentlyAdded, type WallMemory } from "./dashboard-data";

export const memoryHref = (id: string) => `/memories/${id}`;

/* Home keeps the shape of the Heartwood concept: a greeting on a curve of sage, the family in five figures,
   "Recently added" hung as a mosaic of photographs, and a narrow column of what is coming. */

const page = "mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-14";

/** Home, as it looks when the family has memories. */
export function Dashboard() {
  const me = useMe();
  return (
    <>
      <Greet
        title={
          <>
            <Suspense fallback="Welcome home">
              <PartOfDay />
            </Suspense>
            , <em className="text-forest">{me.firstName}.</em>
          </>
        }
        action={
          <ButtonLink
            variant="gold"
            size="lg"
            href={ADD_MEMORY}
            data-tour="add"
            icon={<Plus aria-hidden="true" strokeWidth={2.25} />}
            className="shrink-0 shadow-soft max-lg:hidden [&_svg]:size-6"
          >
            Add memory
          </ButtonLink>
        }
      >
        <Figures />
      </Greet>

      <WelcomeTour />
      <WaitingLine className={cn(page, "-mb-6 pt-10 lg:-mb-8 lg:pt-12")} />
      <div
        className={cn(
          page,
          "grid gap-14 pt-16 pb-16 sm:grid-cols-2 sm:gap-x-8 lg:pt-20 min-[88rem]:grid-cols-12 min-[88rem]:grid-rows-[auto_auto_1fr] min-[88rem]:gap-x-10 min-[88rem]:gap-y-12",
        )}
      >
        <div className="max-sm:order-2 sm:max-[88rem]:col-span-2 min-[88rem]:col-span-4 min-[88rem]:col-start-9">
          <Suspense fallback={<ComingUpWaiting />}>
            <ComingUp />
          </Suspense>
        </div>
        <div className="grid content-start gap-16 max-sm:order-1 sm:col-span-2 min-[88rem]:col-span-8 min-[88rem]:col-start-1 min-[88rem]:row-span-3 min-[88rem]:row-start-1">
          <RecentlyAdded />
          <Suspense>
            <OnThisDay />
          </Suspense>
        </div>
        <div className="max-sm:order-3 sm:col-span-2 min-[88rem]:col-span-4 min-[88rem]:col-start-9">
          <Suspense>
            <StoryPrompt />
          </Suspense>
        </div>
      </div>
    </>
  );
}

/** The greeting, on the curve of sage the concept opens with. */
function Greet({ title, action, children }: { title: ReactNode; action?: ReactNode; children?: ReactNode }) {
  return (
    <section aria-labelledby="greeting" className="relative isolate overflow-hidden">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[23rem] bg-sage-light [clip-path:ellipse(95%_100%_at_30%_0%)] sm:h-[25rem]"
      />
      <div className={cn(page, "pt-10 lg:pt-20")}>
        <div className="flex items-end justify-between gap-8">
          <h1
            id="greeting"
            className="text-[clamp(2.75rem,5.2vw,5rem)] leading-[0.98] font-light tracking-[-0.02em] text-balance text-ink"
          >
            {title}
          </h1>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}

/**
 * The family in a few numbers. On a phone, a short list, like the first page of a family book: what on the left,
 * how many on the right. From a tablet up, figures side by side under a thin rule.
 */
function Figures() {
  const figures = familyFigures();
  return (
    <dl className="mt-6 mb-6 grid divide-y divide-walnut/15 border-y border-walnut/35 sm:mt-10 sm:mb-0 sm:grid-cols-3 sm:gap-y-6 sm:divide-y-0 sm:border-b-0 lg:mt-12 xl:grid-cols-5">
      {figures.map(({ value, label, year }, i) => (
        <div
          key={label}
          className={cn(
            "flex items-baseline justify-between gap-4 py-2.5 sm:flex-col-reverse sm:items-start sm:justify-start sm:gap-0 sm:pt-4 sm:pr-5 sm:pb-0",
            i % 3 !== 0 && "sm:max-xl:border-l sm:max-xl:border-walnut/20 sm:max-xl:pl-6",
            i > 0 && "xl:border-l xl:border-walnut/20 xl:pl-6",
          )}
        >
          <dt className="text-ink-soft sm:mt-1">{label}</dt>
          <dd className="font-display text-2xl leading-none text-forest lining-nums sm:text-[2.625rem]">
            {year ? value : value.toLocaleString("en-GB")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function RecentlyAdded() {
  const recent = recentlyAdded();
  if (!recent) return null;
  const { newest, beside, wide } = recent;
  return (
    <section aria-labelledby="recently-added">
      <SectionHead id="recently-added" title="Recently added">
        <Link
          href="/timeline"
          className="inline-flex min-h-tap items-center gap-2 font-medium text-ink underline decoration-gold decoration-1 underline-offset-8 hover:text-forest hover:decoration-forest"
        >
          View on the timeline <span aria-hidden="true">→</span>
        </Link>
      </SectionHead>
      <ul className="grid grid-cols-2 grid-rows-[17rem_12rem_12rem] gap-3 sm:grid-cols-[1.5fr_1fr_1fr] sm:grid-rows-[15rem_13rem] sm:gap-3.5 xl:grid-rows-[17rem_14.5rem]">
        <Tile
          memory={newest}
          isNew
          className="col-span-2 sm:col-span-1 sm:row-span-2"
          sizes="(min-width: 1280px) 290px, (min-width: 640px) 40vw, 100vw"
        />
        {beside.map((memory) => (
          <Tile key={memory.id} memory={memory} sizes="(min-width: 1280px) 200px, (min-width: 640px) 27vw, 50vw" />
        ))}
        {wide && (
          <Tile
            memory={wide}
            className="col-span-2"
            sizes="(min-width: 1280px) 400px, (min-width: 640px) 54vw, 100vw"
          />
        )}
      </ul>
    </section>
  );
}

/** One photograph of the mosaic. Its words lie on a shadow at the foot, as in the concept. */
function Tile({
  memory,
  isNew,
  className,
  sizes,
}: {
  memory: WallMemory;
  isNew?: boolean;
  className?: string;
  sizes: string;
}) {
  const photo = memory.photo!;
  return (
    <li className={cn("min-h-0", className)}>
      <Link href={memoryHref(memory.id)} className={cn("relative block size-full overflow-hidden bg-linen", boxHover)}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={isNew}
          className={cn("object-cover", photo.height > photo.width ? "object-[50%_25%]" : "object-center")}
        />
        {isNew && (
          <span className="absolute top-3.5 left-3.5 rounded-[2px] bg-ivory px-2.5 py-1 text-sm font-semibold text-forest">
            New
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-linear-to-b from-transparent to-forest-deep/80 px-4 pt-12 pb-3.5 text-ivory">
          <span className="block font-display text-[1.375rem] leading-[1.1] font-medium">{memory.title}</span>
          <span className="mt-1 block text-sm leading-snug text-ivory/90">
            {formatWhen(memory.eventDate, memory.dateKnown, true)} · added by {memory.by.firstName}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** Home for a family with nothing on the wall yet: the same page, with empty frames waiting for the first photo. */
export function EmptyDashboard() {
  return (
    <>
      <Greet title="Your family story starts here">
        <p className="mt-5 max-w-[30em] text-lg text-pretty text-ink-soft">
          One photo and a few words are enough. The rest of the family will follow.
        </p>
        <ButtonLink href={ADD_MEMORY} size="lg" className="mt-8 max-sm:w-full">
          Add the first memory
        </ButtonLink>
      </Greet>
      <div className={cn(page, "pt-16 pb-16 lg:pt-20")}>
        <div
          aria-hidden="true"
          className="grid grid-cols-2 grid-rows-[17rem_12rem_12rem] gap-3 sm:grid-cols-[1.5fr_1fr_1fr] sm:grid-rows-[15rem_13rem] sm:gap-3.5 xl:w-2/3"
        >
          <Frame className="col-span-2 sm:col-span-1 sm:row-span-2" icon />
          <Frame />
          <Frame />
          <Frame className="col-span-2" />
        </div>
      </div>
    </>
  );
}

function Frame({ className, icon }: { className?: string; icon?: boolean }) {
  return (
    <span className={cn("grid place-items-center border-2 border-dashed border-line-strong/45 bg-linen/50", className)}>
      {icon && <ImagePlus className="size-9 text-line-strong" strokeWidth={1.5} />}
    </span>
  );
}
