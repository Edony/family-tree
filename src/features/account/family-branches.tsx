import { cn } from "@/lib/cn";
import type { BranchDrawings } from "./art";
import "./family-branches.css";

const STEPS = 6;

interface FamilyBranchesProps {
  drawings: BranchDrawings;
  /** How many fields are done. The first two grow the branches, and each one brings someone of the family. */
  grown: number;
  className?: string;
}

/** Only there to look at: everything it says, the form says too. */
export function FamilyBranches({ drawings, grown, className }: FamilyBranchesProps) {
  const done = Array.from({ length: Math.min(grown, STEPS) }, (_, i) => `s${i + 1}`);
  return (
    <div aria-hidden="true" className={cn("fb", done.join(" "), className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a drawing: there is nothing for next/image to resize */}
      <img className="fb-rings" src="/landing/rings-behind-tree.svg" alt="" />
      <div className="max-lg:hidden" dangerouslySetInnerHTML={{ __html: drawings.left + drawings.right }} />
      <div className="fb-band lg:hidden" dangerouslySetInnerHTML={{ __html: drawings.above }} />
    </div>
  );
}
