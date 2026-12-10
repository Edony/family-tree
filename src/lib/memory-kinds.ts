import { Camera, CookingPot, Feather, Film, Mail, Mic, NotebookPen, type LucideIcon } from "lucide-react";
import type { MemoryKind } from "@/data/types";

/** What each kind of memory is called, and its mark. */
export const memoryKinds: Record<MemoryKind, { label: string; Icon: LucideIcon }> = {
  photo: { label: "Photo", Icon: Camera },
  video: { label: "Video", Icon: Film },
  story: { label: "Story", Icon: Feather },
  letter: { label: "Letter", Icon: Mail },
  recipe: { label: "Recipe", Icon: CookingPot },
  diary: { label: "Diary", Icon: NotebookPen },
  voice: { label: "Voice", Icon: Mic },
};

/** "0:23", "12:05", or with the hours for a long recording, "8:27:21" */
export function minutes(seconds: number) {
  const whole = Math.round(seconds);
  const [h, m, s] = [Math.floor(whole / 3600), Math.floor((whole % 3600) / 60), whole % 60];
  const two = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}
