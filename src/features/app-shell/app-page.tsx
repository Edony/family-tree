import type { ReactNode } from "react";
import { RingMark } from "@/components/brand/wordmark";

/** The width and spacing every page inside the app shares. */
export function AppPage({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-5 pt-8 pb-16 sm:px-8 lg:px-14 lg:pt-14">{children}</div>;
}

/** Stands in for a page of the app that is still to be built, so every link already leads somewhere. */
export function ComingSoon({
  title,
  text,
  children,
  above,
}: {
  title: string;
  text: string;
  children?: ReactNode;
  /** Part of the page that is already built, shown before what is still to come */
  above?: ReactNode;
}) {
  return (
    <AppPage>
      <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-tight font-light text-forest">{title}</h1>
      {above}
      <div className="mt-8 grid justify-items-center gap-5 rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-16 text-center sm:py-24">
        <RingMark className="size-16 text-forest" />
        {children}
        <p className="max-w-[26em] text-lg text-pretty text-ink-soft">{text}</p>
      </div>
    </AppPage>
  );
}
