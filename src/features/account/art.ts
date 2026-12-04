import { readFileSync } from "node:fs";
import { join } from "node:path";

function read(file: string): string {
  return readFileSync(join(process.cwd(), "src/features/account/art", file), "utf8");
}

/** Branches that grow around the sign-up card. Made by hand, in the same style as the tree on the landing page. */
export function branchDrawings() {
  return {
    left: read("branches-left.svg"),
    right: read("branches-right.svg"),
    above: read("branches-above.svg"),
  };
}

export type BranchDrawings = ReturnType<typeof branchDrawings>;
