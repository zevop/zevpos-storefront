import type { Metadata, Viewport } from 'next';
import { connection } from 'next/server';

import { BrandPreview } from '@/components/BrandPreview';
import { brandCss, PAPER } from '@/lib/brand';
import { siteUrl } from '@/lib/site';
import type { Business } from '@/lib/types';
import { wordsFor } from '@/lib/words';
import { buildingWithoutApi, getBusiness } from '@/lib/zevpos';

import { storefront } from '@/storefront.config';

import { display, text } from './fonts';
import './globals.css';

/** The business, or null when it can't be read (the page says why). */
async function business(): Promise<Business | null> {
  try {
    return await getBusiness();
  } catch (err) {
    if (buildingWithoutApi(err)) await connection();
    return null;
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Lets the page run under a notch, using the safe-area insets in globals.css.
  viewportFit: 'cover',
  // Safari's and Chrome's bars take the page's paper colour.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: PAPER.light },
    { media: '(prefers-color-scheme: dark)', color: PAPER.dark },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const b = await business();
  const name = b?.name ?? 'Storefront';
  const icon = storefront.brand.logo ?? b?.logo?.sizes['320'] ?? b?.logo?.url;
  return {
    metadataBase: siteUrl(),
    title: { default: name, template: `%s · ${name}` },
    description: b ? `${wordsFor(b.kind).list}, prices and opening hours for ${name}.` : undefined,
    applicationName: name,
    appleWebApp: { title: name, statusBarStyle: 'default' },
    formatDetection: { telephone: false, address: false, email: false },
    icons: icon ? { icon, apple: icon } : undefined,
    openGraph: { siteName: name, type: 'website' },
  };
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const b = await business();
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <head>{b && <style dangerouslySetInnerHTML={{ __html: brandCss(b, storefront.brand.colour, storefront.brand.roundness) }} />}</head>
      <body>
        <a
          href="#main-content"
          className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        {children}
        {/* For demos and local work only: BRAND_PREVIEW=1. Never on for customers. */}
        {process.env.BRAND_PREVIEW === '1' && <BrandPreview />}
      </body>
    </html>
  );
}
