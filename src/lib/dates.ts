import type { DateKnown } from "@/data/types";

/** Dates are kept as "YYYY-MM-DD". Read as UTC so no time zone can move the day. */
function parse(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

/** A relative added with only the year they were born or died keeps just "YYYY". */
const yearOnly = (iso: string) => /^\d{4}$/.test(iso);

const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "1974-09-21" → "21 September 1974" */
export function formatDate(iso: string): string {
  return yearOnly(iso) ? iso : long.format(parse(iso));
}

const shortDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "1974-09-21" → "21 Sept 1974", where a whole date would take too much room */
export function formatShortDate(iso: string): string {
  return yearOnly(iso) ? iso : shortDay.format(parse(iso));
}

export function yearOf(iso: string): number {
  return yearOnly(iso) ? Number(iso) : parse(iso).getUTCFullYear();
}

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/** "1974-09-21" → "September 1974" */
export function formatMonth(iso: string): string {
  return monthYear.format(parse(iso));
}

const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** "1974-09-21" → { day: "21", month: "Sept" } */
export function dayAndMonth(iso: string): { day: string; month: string } {
  const parts = dayMonth.formatToParts(parse(iso));
  return {
    day: parts.find((part) => part.type === "day")!.value,
    month: parts.find((part) => part.type === "month")!.value.slice(0, 3),
  };
}

/**
 * A memory's date, told only as far as the family knows it:
 * "21 September 1974", "September 1974", "1974" or "Around 1975". `short` stops at the month.
 */
export function formatWhen(iso: string, known: DateKnown, short = false): string {
  if (known === "around") return `Around ${yearOf(iso)}`;
  if (known === "year") return String(yearOf(iso));
  if (known === "month" || short) return formatMonth(iso);
  return formatDate(iso);
}
