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

/** Full years between two dates, for example an age. */
export function yearsBetween(from: string, to: string): number {
  const years = Number(to.slice(0, 4)) - Number(from.slice(0, 4));
  return to.slice(5) < from.slice(5) ? years - 1 : years;
}

/** For example "December 15". Options add the weekday in front or the year at the end. */
export function formatDate(
  date: string,
  language: string,
  { weekday = false, year = false } = {},
): string {
  return new Intl.DateTimeFormat(language, {
    weekday: weekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    year: year ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(parse(date));
}
