/** Dates are plain YYYY-MM-DD text, as stored in the database. They sort alphabetically. */

const parse = (date: string) => new Date(`${date}T00:00:00Z`);

export function isDate(text: string): boolean {
  const date = parse(text);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

export function addDays(date: string, days: number): string {
  const result = parse(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday. */
export const weekdayOf = (date: string) => parse(date).getUTCDay();

/** The Sunday that starts the week of this date. */
export const weekStart = (date: string) => addDays(date, -weekdayOf(date));

/** For example "Tuesday, December 15" or, without the weekday, "December 15". */
export function formatDate(date: string, language: string, { weekday = false } = {}): string {
  return new Intl.DateTimeFormat(language, {
    weekday: weekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(parse(date));
}
