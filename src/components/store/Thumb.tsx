'use client';

import type { Picture as PictureData } from '@/lib/types';

import { Picture } from '../Picture';
import { useStore } from './StoreProvider';

/** A product's picture, or the store's default when it has none. */
export function Thumb({
  picture,
  alt = '',
  sizes,
  className,
  eager,
}: {
  picture: PictureData | null;
  alt?: string;
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  const { fallback } = useStore();
  if (picture) return <Picture picture={picture} alt={alt} sizes={sizes} className={className} eager={eager} />;
  return (
    <picture>
      {fallback.dark && <source media="(prefers-color-scheme: dark)" srcSet={fallback.dark} />}
      <img src={fallback.light} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}
