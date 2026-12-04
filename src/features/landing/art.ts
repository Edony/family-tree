import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Decade } from "./growth-rings";

function read(file: string): string {
  return readFileSync(join(process.cwd(), "src/features/landing/art", file), "utf8");
}

/** Our own drawings, put into the page as they are so their parts can be hovered and pressed. */
export const treeDrawing = read("tree.svg");
export const growthRingsDrawing = read("growth-rings.svg");

/** The words for each ring are written on the ring itself, in the drawing. */
export const decades: Decade[] = [
  ...growthRingsDrawing.matchAll(/class="dec" data-dec="([^"]*)" data-cap="([^"]*)"/g),
].map(([, label, caption]) => ({ label, caption }));
