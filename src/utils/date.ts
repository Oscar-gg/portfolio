/**
 * Dates are always shown in the same language and time zone, so the HTML rendered on the
 * server matches what the browser renders.
 */
const longFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const shortFormat = new Intl.DateTimeFormat("en-US", {
  year: "2-digit",
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});

const monthFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  timeZone: "UTC",
});

/**
 * e.g. "Oct 2022 - Apr 2023", "Oct 2022" when both dates are in the same month, or "2022"
 * when they go from January to December (for things where only the year is known).
 */
export const formatMonthRange = (start: Date, end: Date) => {
  if (
    start.getUTCFullYear() === end.getUTCFullYear() &&
    start.getUTCMonth() === 0 &&
    end.getUTCMonth() === 11
  ) {
    return String(end.getUTCFullYear());
  }

  const from = monthFormat.format(start);
  const to = monthFormat.format(end);
  return from === to ? from : `${from} - ${to}`;
};

/** e.g. "July 10, 2026" */
export const formatLongDate = (date: Date | string) =>
  longFormat.format(new Date(date));

/** e.g. "7/10/26" */
export const formatShortDate = (date: Date | string) =>
  shortFormat.format(new Date(date));
