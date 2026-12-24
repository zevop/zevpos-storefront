import type { Business } from './types';

export const HEX = /^#[0-9a-f]{6}$/i;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

/** The paper colours in globals.css, light and dark. */
export const PAPER = { light: '#FFFFFF', dark: '#0C0C0D' };

/**
 * The business's colour as CSS variables. Text in the brand colour has to be
 * readable, so a pale brand falls back to its deep shade on light paper, and a
 * dark one to its soft tint on dark paper.
 */
export function brandCss(business: Business, override: string | null = null, roundness = 1): string {
  const own = override && HEX.test(override.trim()) ? override.trim() : null;
  const { hex, soft_hex, deep_hex } = business.brand;
  const vars = brandVars(
    own ?? (HEX.test(hex) ? hex : '#5B5BD6'),
    own ? null : { soft: soft_hex, deep: deep_hex },
    roundness,
  );
  return `:root{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`;
}

/**
 * The CSS variables for a brand colour. Shades come from ZevPOS when it sent
 * them, or are worked out from the colour.
 */
export function brandVars(
  colour: string,
  shades: { soft: string; deep: string } | null,
  roundness = 1,
): Record<string, string> {
  const brand = HEX.test(colour) ? colour : '#5B5BD6';
  const soft = shades && HEX.test(shades.soft) ? shades.soft : mix(brand, '#FFFFFF', 0.55);
  const deep = shades && HEX.test(shades.deep) ? shades.deep : mix(brand, '#000000', 0.5);
  const light = contrast(brand, PAPER.light) >= 4.5 ? brand : deep;
  const dark = contrast(brand, PAPER.dark) >= 4.5 ? brand : soft;
  // Text on a filled brand button: white where it reads, ink where it doesn't.
  const onLight = contrast(light, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#18181B';
  const onDark = contrast(dark, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#0C0C0D';
  const r = Number.isFinite(roundness) ? Math.max(0, Math.min(2, roundness)) : 1;
  return {
    '--roundness': String(r),
    '--brand': brand,
    '--brand-soft': soft,
    '--brand-deep': deep,
    '--accent-light': light,
    '--accent-dark': dark,
    '--on-accent-light': onLight,
    '--on-accent-dark': onDark,
  };
}

/** Mixes two colours: 0 is all of the first, 1 all of the second. */
export function mix(a: string, b: string, amount: number): string {
  const ch = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  const out = [1, 3, 5].map((i) => Math.round(ch(a, i) * (1 - amount) + ch(b, i) * amount));
  return `#${out.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}
