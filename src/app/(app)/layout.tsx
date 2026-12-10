import { cookies } from "next/headers";
import { Suspense, type ReactNode } from "react";
import { WHO_COOKIE, whoFrom } from "@/data/signed-in";
import { AfterLoad } from "@/features/app-shell/after-load";
import { AppShell } from "@/features/app-shell/app-shell";

/** Every page of a signed-in member sits inside the same shell. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ForWhoever>{children}</ForWhoever>
    </Suspense>
  );
}

/** Clara's pages come drawn from the server; anyone else's are drawn in the browser, where their account is known. */
async function ForWhoever({ children }: { children: ReactNode }) {
  const who = whoFrom((await cookies()).get(WHO_COOKIE)?.value);
  const shell = <AppShell>{children}</AppShell>;
  return who === "clara" ? shell : <AfterLoad>{shell}</AfterLoad>;
}
