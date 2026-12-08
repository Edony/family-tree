"use client";

import { ErrorPage } from "@/components/site/error-page";

/** A page outside the app that broke while it was drawn. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorPage retry={retry} home="/" />;
}
