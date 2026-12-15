/** Day numbers as stored in the database: 0 = Sunday … 6 = Saturday. */
export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;

const APP_TIME_ZONE = 'Asia/Jerusalem';

/** The localized name of a weekday, e.g. "Sunday" / "יום ראשון". */
export function weekdayName(day: number, language: string, style: 'long' | 'short' = 'long') {
  // 1 January 2023 was a Sunday.
  const date = new Date(Date.UTC(2023, 0, 1 + day));
  return new Intl.DateTimeFormat(language, { weekday: style, timeZone: 'UTC' }).format(date);
}

/** Today's date in Israel as YYYY-MM-DD, whatever the phone's own time zone is. */
export function todayInIsrael(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIME_ZONE }).format(now);
}

/** Today's weekday in Israel. */
export function weekdayInIsrael(now = new Date()): number {
  return new Date(`${todayInIsrael(now)}T00:00:00Z`).getUTCDay();
}
