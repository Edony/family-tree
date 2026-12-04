/** Dates are kept as "YYYY-MM-DD". Read as UTC so no time zone can move the day. */
function parse(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "1974-09-21" → "21 September 1974" */
export function formatDate(iso: string): string {
  return long.format(parse(iso));
}

export function yearOf(iso: string): number {
  return parse(iso).getUTCFullYear();
}
