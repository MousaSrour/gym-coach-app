const VIDEO_ID = /^[\w-]{11}$/;
const HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'www.youtube-nocookie.com',
  'youtu.be',
]);

/** Accepts links pasted without "https://". Returns null when it is not a web address. */
export function normalizeUrl(input: string): string | null {
  const text = input.trim();
  const withProtocol = /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`;
  if (/\s/.test(text) || !URL.canParse(withProtocol)) return null;
  const url = new URL(withProtocol);
  const isWeb = url.protocol === 'https:' || url.protocol === 'http:';
  return isWeb && url.hostname.includes('.') ? url.href : null;
}

/** Finds the video id in watch, youtu.be, shorts, live and embed links. */
export function youTubeId(input: string): string | null {
  const href = normalizeUrl(input);
  if (!href) return null;
  const url = new URL(href);
  if (!HOSTS.has(url.hostname)) return null;

  const [first, second] = url.pathname.split('/').filter(Boolean);
  let id: string | null | undefined;
  if (url.hostname === 'youtu.be') id = first;
  else if (first === 'watch') id = url.searchParams.get('v');
  else if (first && ['shorts', 'live', 'embed', 'v'].includes(first)) id = second;
  return id && VIDEO_ID.test(id) ? id : null;
}

/** "90", "90s" or "1h2m3s" in seconds. */
function parseStart(value: string | null): number {
  const match = value?.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return 0;
  const [, hours = 0, minutes = 0, seconds = 0] = match;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}

/** Converts any YouTube link to its embed address, or null for other links. */
export function youTubeEmbedUrl(input: string): string | null {
  const id = youTubeId(input);
  if (!id) return null;
  const params = new URL(normalizeUrl(input)!).searchParams;
  const start = parseStart(params.get('t') ?? params.get('start'));
  const query = new URLSearchParams({ rel: '0', playsinline: '1' });
  if (start > 0) query.set('start', String(start));
  return `https://www.youtube-nocookie.com/embed/${id}?${query}`;
}

export function youTubeThumbnail(input: string): string | null {
  const id = youTubeId(input);
  return id && `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}
