import type { ComponentProps, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

interface CardProps extends ComponentProps<"div"> {
  tone?: "paper" | "linen" | "forest";
}

const tones = {
  paper: "border border-line bg-paper",
  linen: "bg-linen",
  forest: "bg-forest text-on-forest",
};

/** What every box that opens something does under the mouse: its shadow grows. Its title turns green with it. */
export const boxHover = "transition-shadow hover:shadow-lifted";

/** A sheet of paper for anything that belongs together. */
export function Card({ tone = "paper", className, ...rest }: CardProps) {
  return <div {...rest} className={cn("rounded-lg p-6 sm:p-8", tones[tone], className)} />;
}

interface MediaCardProps {
  href: string;
  title: string;
  /** A date, a place, a name */
  meta?: ReactNode;
  children?: ReactNode;
  photo?: { src: string; alt: string };
  /** Which part of the photo to keep in view */
  focus?: string;
  className?: string;
}

/** A photograph with a few words; the whole card opens it. */
export function MediaCard({ href, title, meta, children, photo, focus = "50% 35%", className }: MediaCardProps) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg border border-line bg-paper shadow-soft focus-within:shadow-lifted",
        boxHover,
        className,
      )}
    >
      {photo && (
        <div className="relative aspect-4/3 overflow-hidden bg-linen">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
            style={{ objectPosition: focus }}
          />
        </div>
      )}
      <div className="grid content-start gap-2 p-6">
        <h3 className="text-xl">
          <Link
            href={href}
            className="group-hover:text-forest after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-forest"
          >
            {title}
          </Link>
        </h3>
        {meta && <p className="text-sm font-medium text-walnut">{meta}</p>}
        {children && <div className="text-ink-soft">{children}</div>}
      </div>
    </article>
  );
}
