import { redirect } from "next/navigation";
import { currentPersonId } from "@/data/mock-family";

/** My profile is the member's own page among the family's, the same as everyone else's. */
export default function ProfilePage() {
  redirect(`/members/${currentPersonId}`);
}
