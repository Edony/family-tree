import type { ReactNode } from "react";

/** The heading of a part of Home, with its one way further on the right. */
export function SectionHead({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id={id} className="text-[2.125rem] leading-tight text-ink">
        {title}
      </h2>
      {children}
    </div>
  );
}
