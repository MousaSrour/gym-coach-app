/**
 * Cloudflare Turnstile tells people from robots, mostly without asking them
 * anything. Supabase checks the answer, so skipping this in the browser is
 * useless once the check is switched on there.
 */
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface Turnstile {
  render: (container: HTMLElement, options: Record<string, unknown>) => string | undefined;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

export class RobotCheckError extends Error {
  override name = 'RobotCheckError';
}

/** Public by design. Without it there is no check, for example on a developer's computer. */
const siteKey = () => import.meta.env.VITE_TURNSTILE_SITE_KEY;

let loading: Promise<Turnstile> | undefined;

function load(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      // The next attempt starts again, for example once the connection is back.
      loading = undefined;
      script.remove();
      reject(new RobotCheckError('script'));
    };
    script.src = SCRIPT_URL;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}

/** Starts the download early, so that sending the form doesn't have to wait for it. */
export function preloadRobotCheck(): void {
  if (siteKey()) load().catch(() => undefined);
}

/**
 * Returns the proof that Supabase asks for. Each proof works once, so every
 * attempt to send a form needs a new one. Cloudflare shows a checkbox inside
 * `container` only when it has doubts.
 */
export async function checkForRobot(
  container: HTMLElement | null,
  language: string,
): Promise<string | undefined> {
  const key = siteKey();
  if (!key || !container) return undefined;
  const turnstile = await load();
  let widgetId: string | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = (reason: unknown) => {
        reject(new RobotCheckError(String(reason)));
        return true;
      };
      widgetId = turnstile.render(container, {
        sitekey: key,
        language,
        appearance: 'interaction-only',
        size: 'flexible',
        theme: 'light',
        retry: 'never',
        // A checkbox is valid for two minutes. Somebody slower gets a new one.
        'refresh-timeout': 'auto',
        callback: resolve,
        'error-callback': fail,
        'unsupported-callback': () => fail('unsupported'),
      });
    });
  } finally {
    if (widgetId) turnstile.remove(widgetId);
  }
}
