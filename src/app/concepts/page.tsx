import { redirect } from "next/navigation";

/** /concepts has no page of its own: the overview lives at the root. */
export default function ConceptsIndex() {
  redirect("/");
}
