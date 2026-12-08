import { Archive, GitCommitVertical, House, Network, Users, type LucideIcon } from "lucide-react";
import { currentPersonId, family, fullName, getPerson } from "@/data/mock-family";

export interface Place {
  href: string;
  label: string;
  /** On a phone's bottom bar, where five words must fit side by side */
  short: string;
  Icon: LucideIcon;
}

/** Where a member can go from every page, in the same order everywhere. */
export const places: Place[] = [
  { href: "/dashboard", label: "Home", short: "Home", Icon: House },
  { href: "/timeline", label: "Timeline", short: "Timeline", Icon: GitCommitVertical },
  { href: "/tree", label: "Family tree", short: "Tree", Icon: Network },
  { href: "/members", label: "Family members", short: "Members", Icon: Users },
  { href: "/vault", label: "Memory vault", short: "Vault", Icon: Archive },
];

export const HOME = "/dashboard";
export const ADD_MEMORY = "/memories/new";
export const NOTIFICATIONS = "/notifications";

/** The profile menu */
export const yours = [
  { href: "/profile", label: "My profile" },
  { href: "/settings", label: "Account settings" },
];
/** Logging out leads back to the landing page. */
export const LOG_OUT = "/";

/** Marked as the page you are on, also from the pages below it. */
export function isHere(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const me = getPerson(currentPersonId)!;

/** Who is signed in and in which family, while there is no back end. */
export const session = {
  name: fullName(me),
  firstName: me.firstName,
  photo: me.photo,
  family: family.name,
  cover: "/photos/porch-family.jpg",
};
