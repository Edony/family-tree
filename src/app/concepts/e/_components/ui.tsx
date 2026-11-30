"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { brand } from "@/config/brand";
import { conceptHref } from "@/config/concepts";

/** Splits "Moments we *hang on* to." into plain and emphasised parts. */
export function splitEmphasis(text: string): { text: string; em: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part) => (part.startsWith("*") ? { text: part.slice(1, -1), em: true } : { text: part, em: false }));
}

/** Renders text with *starred* words in italic, in the given colour class. */
export function Emphasis({ text, emClassName }: { text: string; emClassName: string }) {
  return (
    <>
      {splitEmphasis(text).map((part, i) =>
        part.em ? (
          <em key={i} className={emClassName}>
            {part.text}
          </em>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

/** The text wordmark with a small gold knot, the concept's one ornament. */
export function Wordmark({ tone = "light" }: { tone?: "light" | "dark" }) {
  const light = tone === "light";
  return (
    <Link
      href={conceptHref("e")}
      className={`inline-flex items-center gap-2.5 font-e-display text-[1.7rem] leading-none ${
        light ? "text-e-linen" : "text-e-ink"
      }`}
    >
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="shrink-0">
        <path
          d="M2 15c4 0 5-9 9-9s3.5 6 0 6-3-6 1-6 5 9 8 9"
          fill="none"
          stroke="var(--e-gold)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span>
        {brand.wordmark.first}{" "}
        <em className={light ? "text-e-gold-soft" : "text-e-gold-deep"}>{brand.wordmark.second}</em>
      </span>
    </Link>
  );
}

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
}

/** True when the media query matches. Always false on the server. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
