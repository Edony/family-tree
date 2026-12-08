import type { Metadata } from "next";
import { NotFoundPage } from "@/components/site/state-page";

export const metadata: Metadata = { title: "Page not found" };

/** Any address that leads nowhere. */
export default function NotFound() {
  return <NotFoundPage />;
}
