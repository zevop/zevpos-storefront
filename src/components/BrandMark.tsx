import type { Business } from '@/lib/types';

import { storefront } from '@/storefront.config';

import { Picture } from './Picture';

/** The business's logo, or its initials when it has none. */
export function BrandMark({
  business,
  size,
  className = '',
}: {
  business: Business;
  size: number;
  className?: string;
}) {
  const style = { width: size, height: size };
  const own = storefront.brand.logo;
  if (own) {
    return (
      <span
        className={`block shrink-0 overflow-hidden rounded-[calc(22%*var(--roundness,1))] bg-white ring-1 ring-black/5 ${className}`}
        style={style}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a local file, see storefront.config.ts */}
        <img src={own} alt="" className="h-full w-full bg-transparent! object-contain p-[8%]" />
      </span>
    );
  }
  if (business.logo) {
    return (
      <span
        className={`block shrink-0 overflow-hidden rounded-[calc(22%*var(--roundness,1))] bg-white ring-1 ring-black/5 ${className}`}
        style={style}
      >
        <Picture
          picture={business.logo}
          alt=""
          sizes={`${size}px`}
          eager
          className="h-full w-full bg-transparent! object-contain p-[8%]"
        />
      </span>
    );
  }
  const initials = business.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-[calc(22%*var(--roundness,1))] bg-paper-2 font-display text-ink ring-1 ring-rule ${className}`}
      style={{ ...style, fontSize: size * 0.4 }}
    >
      {initials}
    </span>
  );
}
