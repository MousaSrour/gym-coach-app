import { youTubeEmbedUrl } from '@/lib/youtube';

/** Renders nothing when the link is not a YouTube video. */
export function YouTubePlayer({ url, title }: { url: string; title: string }) {
  const src = youTubeEmbedUrl(url);
  if (!src) return null;
  return (
    <iframe
      src={src}
      title={title}
      loading="lazy"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      // YouTube refuses to play without knowing the embedding site.
      referrerPolicy="strict-origin-when-cross-origin"
      className="aspect-video w-full rounded-xl bg-stone-200"
    />
  );
}
