import {
  BrowserClient,
  defaultStackParser,
  makeFetchTransport,
  Scope,
  type ErrorEvent,
} from '@sentry/browser';

export interface SafeReport {
  name: string;
  message: string;
  stack: string;
  /** The screen, without ids. */
  path: string;
}

let client: BrowserClient | undefined;

/** The first line of a stack repeats the message, so only the places in our code are kept. */
const places = (stack: string) =>
  defaultStackParser(stack)
    .filter(({ filename }) => filename?.startsWith(window.location.origin))
    .map(({ filename, function: name, lineno, colno }) => ({
      filename,
      function: name,
      lineno,
      colno,
      in_app: true,
    }));

/**
 * No integrations: those would also collect clicks, visited pages and the
 * console. `beforeSend` has the last word on what leaves the device.
 */
export function send(dsn: string, report: SafeReport): void {
  const event: Pick<ErrorEvent, 'exception' | 'request' | 'level'> = {
    level: 'error',
    exception: {
      values: [
        {
          type: report.name,
          value: report.message,
          stacktrace: { frames: places(report.stack) },
        },
      ],
    },
    request: {
      url: window.location.origin + report.path,
      headers: { 'User-Agent': navigator.userAgent },
    },
  };
  client ??= new BrowserClient({
    dsn,
    transport: makeFetchTransport,
    stackParser: defaultStackParser,
    integrations: [],
    sendClientReports: false,
    // Otherwise Sentry stores the internet address a report came from.
    dataCollection: { userInfo: false },
    environment: 'live',
    beforeSend: ({ event_id, timestamp, platform, environment, exception, request, level }) => ({
      type: undefined,
      event_id,
      timestamp,
      platform,
      environment,
      exception,
      request,
      level,
    }),
  });
  client.captureEvent(event, undefined, new Scope());
}
