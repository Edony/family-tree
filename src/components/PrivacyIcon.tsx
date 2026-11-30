import { CalendarClock, Leaf, Lock, Users } from "lucide-react";
import type { PrivacyLevel } from "@/data/family";

const icons = {
  private: Lock,
  family: Users,
  "reveal-on-date": CalendarClock,
  "reveal-after-passing": Leaf,
} as const;

/** One icon per privacy level. Each concept wraps it in its own badge style. */
export function PrivacyIcon({ level, className }: { level: PrivacyLevel; className?: string }) {
  const Icon = icons[level];
  return <Icon className={className} aria-hidden strokeWidth={1.75} />;
}
