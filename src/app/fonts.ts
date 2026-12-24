import { Inter, Plus_Jakarta_Sans } from 'next/font/google';

/*
 * The site's two fonts: one for headings and names, one for everything
 * else. Swap either for any font on Google Fonts (import it by name above),
 * or a file of your own with next/font/local.
 */

export const display = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-display-face',
  display: 'swap',
});

export const text = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-text',
  display: 'swap',
});
