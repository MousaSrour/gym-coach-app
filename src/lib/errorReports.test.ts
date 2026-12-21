import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const DSN = 'https://key@o1.ingest.de.sentry.io/2';
const fetchMock = vi.fn(() => Promise.resolve(new Response('{}')));
let reports: typeof import('./errorReports');

beforeEach(async () => {
  vi.resetModules();
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('VITE_SENTRY_DSN', DSN);
  window.history.replaceState(null, '', '/');
  reports = await import('./errorReports');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

/** Exactly what leaves the device. */
async function sentText(count = 1): Promise<string> {
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(count), 5000);
  const [, options] = fetchMock.mock.calls.at(-1) as unknown as [string, RequestInit];
  return options.body as string;
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

describe('error reports', () => {
  it('say what broke and on which screen, but not for whom', async () => {
    const id = '0b5f8a52-7c1d-4f0e-9a43-2f6f3c1f9f10';
    window.history.replaceState(null, '', `/coach/clients/${id}/details?name=Noa#token=secret`);
    document.title = 'Noa Barak';
    reports.reportError(
      new TypeError(`Bad value "bad knee" for noa@example.test נועה 0501234567 ${id}`),
    );
    const text = await sentText();
    expect(text).toContain('Bad value');
    expect(text).toContain('/coach/clients/:value/details');
    for (const secret of ['knee', 'noa', 'Noa', 'נועה', '0501234567', id, 'secret']) {
      expect(text).not.toContain(secret);
    }
    expect(text).toContain('"infer_ip":"never"');
  });

  it('contain only the fields we chose', async () => {
    reports.reportError(new Error('Broken'));
    const event = JSON.parse((await sentText()).split('\n')[2]!) as Record<string, unknown>;
    expect(Object.keys(event).sort()).toEqual([
      'environment',
      'event_id',
      'exception',
      'level',
      'platform',
      'request',
      'sdk',
      'timestamp',
    ]);
  });

  it('send only the code of a database error, never its message', async () => {
    reports.reportRequestError({
      code: '22P02',
      message: 'invalid input: "knee"',
      details: 'Key (email)=(noa@example.test)',
    });
    const text = await sentText();
    expect(text).toContain('Server error 22P02');
    expect(text).not.toMatch(/knee|noa/);
  });

  it('leave out everyday failures', async () => {
    reports.reportRequestError({ code: 'P0001', message: 'invalid_invite' });
    reports.reportRequestError({ code: '23503', message: 'still used' });
    reports.reportRequestError({ code: 'invalid_credentials', message: 'x', status: 400 });
    reports.reportRequestError(new TypeError('Failed to fetch'));
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('stop after a few, and send the same error once', async () => {
    for (let i = 0; i < 3; i++) reports.reportError(new Error('Same'));
    await sentText();
    for (const letter of 'abcdefgh') reports.reportError(new Error(letter));
    await sentText(5);
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('are off without an address', async () => {
    vi.stubEnv('VITE_SENTRY_DSN', '');
    reports.reportError(new Error('Broken'));
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
