import { describe, expect, it } from 'vitest';
import { normalizeUrl, youTubeEmbedUrl, youTubeId } from './youtube';

const ID = 'aBcDeF12_-3';

describe('youTubeId', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/watch?list=PL1&v=${ID}&t=10s`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?si=share`,
    `https://www.youtube.com/shorts/${ID}?feature=share`,
    `https://www.youtube.com/live/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `youtube.com/watch?v=${ID}`,
    `  https://youtu.be/${ID}  `,
  ])('finds the id in %s', (url) => {
    expect(youTubeId(url)).toBe(ID);
  });

  it.each([
    '',
    'not a link',
    'https://vimeo.com/12345',
    `https://evil.com/watch?v=${ID}`,
    `https://youtube.com.evil.com/watch?v=${ID}`,
    'https://www.youtube.com/watch?v=short',
    'https://www.youtube.com/@channel',
    `javascript:alert(1)//youtu.be/${ID}`,
  ])('rejects %s', (url) => {
    expect(youTubeId(url)).toBeNull();
  });
});

describe('youTubeEmbedUrl', () => {
  it.each([
    ['', null],
    ['?t=90', '90'],
    ['?t=1m30s', '90'],
    ['?start=5', '5'],
    ['?t=nonsense', null],
  ])('keeps the start time of "%s"', (query, start) => {
    const url = new URL(youTubeEmbedUrl(`https://youtu.be/${ID}${query}`)!);
    expect(url.origin + url.pathname).toBe(`https://www.youtube-nocookie.com/embed/${ID}`);
    expect(url.searchParams.get('start')).toBe(start);
  });
});

describe('normalizeUrl', () => {
  it('adds a missing protocol and rejects anything that is not a web address', () => {
    expect(normalizeUrl('example.com/a')).toBe('https://example.com/a');
    expect(normalizeUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeUrl('hello')).toBeNull();
  });
});
