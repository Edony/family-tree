"use client";

import { ErrorPage } from "@/components/site/error-page";

/** A page of the admin area that broke while it was drawn. The side bar stays. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorPage retry={retry} home="/admin" inShell />;
}
