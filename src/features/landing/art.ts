import { readFileSync } from "node:fs";
import { join } from "node:path";

function read(file: string): string {
  return readFileSync(join(process.cwd(), "src/features/landing/art", file), "utf8");
}

/** Our own drawings, put into the page as they are so their parts can be hovered and pressed. */
export const treeDrawing = read("tree.svg");
