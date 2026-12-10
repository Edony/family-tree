import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { WHO_COOKIE, whoFrom } from "@/data/signed-in";

/** My profile is the member's own page among the family's, the same as everyone else's. */
export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <ToMine />
    </Suspense>
  );
}

async function ToMine(): Promise<null> {
  redirect(`/members/${whoFrom((await cookies()).get(WHO_COOKIE)?.value)}`);
}
