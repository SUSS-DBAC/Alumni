/**
 * Controlled brand assets — single source of truth for logo references.
 *
 * DBAC logo v2 (finalised 2026-12-07). Files are the outlined originals from
 * dbac-logo-final.zip (SHA-256 5078b025…f383), copied byte-for-byte into
 * public/images/. Do not redraw, recolour, stretch or regenerate the wordmark
 * as text. Colours: SUSS Blue #20275C, SUSS Red #D92D27 (letter C only).
 * Tagline "Dream, Dare, Do" is part of the lockup.
 *
 * Minimum rendered widths (screen): primary 120px, horizontal 160px,
 * wordmark 80px; below that use the D icon (favicon). Clear space: at least
 * half the width of the letter S on all sides.
 *
 * SUSS university logo is a separate controlled asset (official artwork,
 * unmodified). It has no DBAC variants and must never be recreated with
 * DBAC type or colours.
 *
 * Bump ASSET_VERSION when logo files change, to bust browser/CDN caches.
 */
export const ASSET_VERSION = '2';

export type Brand = 'dbac' | 'suss';
export type DbacVariant = 'primary' | 'horizontal' | 'wordmark';
export type LogoTheme = 'dark' | 'light';

export interface BrandAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
}

const v = `?v=${ASSET_VERSION}`;

const dbac: Record<DbacVariant, Record<LogoTheme, BrandAsset>> = {
  primary: {
    dark: { src: `/images/dbac-logo.svg${v}`, width: 577, height: 316, alt: 'SUSS DBAC — Dream, Dare, Do' },
    light: { src: `/images/dbac-logo-light.svg${v}`, width: 577, height: 316, alt: 'SUSS DBAC — Dream, Dare, Do' },
  },
  horizontal: {
    dark: { src: `/images/dbac-logo-horizontal.svg${v}`, width: 1069, height: 221, alt: 'SUSS DBAC — Dream, Dare, Do' },
    light: { src: `/images/dbac-logo-horizontal-light.svg${v}`, width: 1069, height: 221, alt: 'SUSS DBAC — Dream, Dare, Do' },
  },
  wordmark: {
    dark: { src: `/images/dbac-logo-wordmark.svg${v}`, width: 577, height: 221, alt: 'SUSS DBAC' },
    light: { src: `/images/dbac-logo-wordmark-light.svg${v}`, width: 577, height: 221, alt: 'SUSS DBAC' },
  },
};

const suss: BrandAsset = {
  src: '/images/suss-logo-sm.png',
  width: 480,
  height: 274,
  alt: 'Singapore University of Social Sciences',
};

export function brandAsset(
  brand: Brand,
  variant: DbacVariant = 'primary',
  theme: LogoTheme = 'dark',
): BrandAsset {
  return brand === 'suss' ? suss : dbac[variant][theme];
}
