"use client";

import { ErrorPage } from "@/components/site/error-page";
import "./globals.css";

/** When even the frame of every page fails, this stands in for all of it, with its own document. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <ErrorPage retry={retry} home="/" />
      </body>
    </html>
  );
}
