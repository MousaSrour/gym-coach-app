import type { SafeReport } from './sentry';

/**
 * Tells us about errors in the live app, through Sentry. A report never says who
 * it happened to: `describe` and `sentry.ts` pick what goes in, everything else
 * stays on the device. The Sentry code is only downloaded once something breaks.
 */
const MAX_REPORTS = 5;
const sent = new Set<string>();

/** Public by design. Without it nothing is reported, for example on a developer's computer. */
const dsn = () => import.meta.env.VITE_SENTRY_DSN;

/** Removes anything a person may have typed from an error message. */
const clean = (text: string) =>
  text
    .replace(/"[^"]*"?/g, '"…"')
    .replace(/https?:\S+/g, '(link)')
    .replace(/\S+@\S+/g, '(email)')
    .replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '(id)')
    .replace(/\d{4,}/g, '(number)')
    .replace(/[^\x20-\x7e…]+/g, '(text)')
    .slice(0, 200);

/** Keeps only fixed words, so ids, dates and invite codes don't get out. */
export const safePath = (path: string) =>
  path
    .split('/')
    .map((part) => (/^[a-z-]{0,20}$/.test(part) ? part : ':value'))
    .join('/');

function describe(error: Error): SafeReport {
  const code = 'code' in error && typeof error.code === 'string' ? error.code : undefined;
  return {
    // A server's own message can repeat what was typed, so only its code is sent.
    message: code === undefined ? clean(error.message) : `Server error ${clean(code)}`,
    name: clean(error.name),
    stack: error.stack ?? '',
    path: safePath(window.location.pathname),
  };
}

export function reportError(error: unknown): void {
  const address = dsn();
  if (!address || !(error instanceof Error)) return;
  const report = describe(error);
  const key = `${report.name} ${report.message} ${report.path}`;
  // Something that keeps failing would use up the free monthly reports.
  if (sent.has(key) || sent.size >= MAX_REPORTS) return;
  sent.add(key);
  // Without a connection there is nobody to tell.
  import('./sentry').then(({ send }) => send(address, report)).catch(() => undefined);
}

/** SQLSTATEs the app explains to people itself: our own refusals and rows still in use. */
const EXPECTED = new Set(['P0001', '23001', '23503']);

/** Reports a failed request, unless it is an everyday thing such as a wrong password. */
export function reportRequestError(error: unknown): void {
  if (typeof error !== 'object' || error === null) return;
  const { code, status } = error as { code?: unknown; status?: unknown };
  if (typeof code !== 'string') return;
  const isDatabase = /^([0-9A-Z]{5}|PGRST\w+)$/.test(code) && !EXPECTED.has(code);
  const isServerDown = typeof status === 'number' && status >= 500;
  // When the robot check is set up wrong, nobody can log in.
  if (!isDatabase && !isServerDown && code !== 'captcha_failed') return;
  // The database client hands over plain objects, not real errors.
  reportError(error instanceof Error ? error : Object.assign(new Error(), { code }));
}

/** Catches the errors that no part of the app handles. */
export function watchForErrors(): void {
  window.addEventListener('error', (event) => reportError(event.error));
  window.addEventListener('unhandledrejection', (event) => reportError(event.reason));
}
