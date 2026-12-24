import type { Picture as PictureData } from '@/lib/types';

/*
 * A picture from ZevPOS. The API already serves each one at 320, 640 and
 * 1280 wide, so the browser picks a size from srcset and no image server is
 * needed: this works the same on every host.
 */
export function Picture({
  picture,
  alt,
  sizes,
  className,
  eager = false,
}: {
  picture: PictureData;
  alt: string;
  /** How wide it's shown, for the browser to choose a size: "(min-width: 1024px) 50vw, 100vw". */
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  const set = Object.entries(picture.sizes)
    .filter(([w, url]) => /^\d+$/.test(w) && url)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([w, url]) => `${url} ${w}w`)
    .join(', ');
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sized by the API, see above
    <img
      src={picture.sizes['640'] ?? picture.url}
      srcSet={set || undefined}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  );
}
