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

/** e.g. "July 10, 2026" */
export const formatLongDate = (date: Date | string) =>
  longFormat.format(new Date(date));

/** e.g. "7/10/26" */
export const formatShortDate = (date: Date | string) =>
  shortFormat.format(new Date(date));
