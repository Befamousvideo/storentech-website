/**
 * Tap-to-call visibility for the /restaurants landing only.
 * There is no site-wide call-button component; Sarah is an image with no
 * schedule. Do not reuse these hours on other routes unless asked.
 *
 * Shown: Monday–Thursday, 9:00 AM–5:00 PM America/Los_Angeles.
 * Hidden: Friday–Sunday, and December 23–25 (local date).
 */
export const CALL_BUTTON_TIME_ZONE = "America/Los_Angeles" as const;
export const CALL_BUTTON_WEEKDAYS = new Set(["Mon", "Tue", "Wed", "Thu"]);
export const CALL_BUTTON_START_HOUR = 9;
export const CALL_BUTTON_END_HOUR = 17;
export const CALL_BUTTON_BLACKOUT_MONTH = 12;
export const CALL_BUTTON_BLACKOUT_DAYS = new Set([23, 24, 25]);

function part(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
) {
  return parts.find((entry) => entry.type === type)?.value ?? "";
}

export function isCallButtonVisible(
  now: Date = new Date(),
  timeZone: string = CALL_BUTTON_TIME_ZONE,
) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);

  const weekday = part(parts, "weekday");
  const month = Number(part(parts, "month"));
  const day = Number(part(parts, "day"));
  const hour = Number(part(parts, "hour"));

  if (
    month === CALL_BUTTON_BLACKOUT_MONTH &&
    CALL_BUTTON_BLACKOUT_DAYS.has(day)
  ) {
    return false;
  }

  if (!CALL_BUTTON_WEEKDAYS.has(weekday)) {
    return false;
  }

  return hour >= CALL_BUTTON_START_HOUR && hour < CALL_BUTTON_END_HOUR;
}
