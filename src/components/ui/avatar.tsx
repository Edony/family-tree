import Image from "next/image";
import { cn } from "@/lib/cn";

const sizes = { xs: 28, sm: 40, md: 56, lg: 80, xl: 128 };
const letters = { xs: "text-xs", sm: "text-sm", md: "text-lg", lg: "text-2xl", xl: "text-3xl" };

interface AvatarProps {
  name: string;
  photo?: string;
  size?: keyof typeof sizes;
  shape?: "circle" | "portrait";
  /** Set when the name is already written beside it, so it is not read out twice */
  decorative?: boolean;
  className?: string;
}

/** A face, or the first letters of a name when there is no photo yet. */
export function Avatar({ name, photo, size = "md", shape = "circle", decorative, className }: AvatarProps) {
  const px = sizes[size];
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden bg-sage-light font-display font-medium text-forest",
        shape === "portrait" ? "rounded-portrait" : "rounded-full",
        letters[size],
        className,
      )}
      style={{ width: px, height: shape === "portrait" ? Math.round(px * 1.25) : px }}
    >
      {photo ? <Image src={photo} alt="" fill sizes={`${px * 2}px`} className="object-cover object-[50%_20%]" /> : initials}
    </span>
  );
}

interface AvatarGroupProps {
  people: Array<{ name: string; photo?: string }>;
  max?: number;
}

export function AvatarGroup({ people, max = 4 }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <span
      role="img"
      aria-label={people.map((person) => person.name).join(", ")}
      className="flex -space-x-3 *:ring-3 *:ring-paper"
    >
      {shown.map((person) => (
        <Avatar key={person.name} {...person} decorative />
      ))}
      {rest > 0 && (
        <span
          aria-hidden="true"
          className="relative inline-grid size-14 place-items-center rounded-full bg-linen text-sm font-semibold text-walnut"
        >
          +{rest}
        </span>
      )}
    </span>
  );
}
