import type { SVGProps } from 'react';

/**
 * Lok Lingu mark: a padlock shaped like a speech bubble, with a singing bird
 * as the keyhole. Idea: the bird unlocks the language ("Lok" = lock).
 * Draws in currentColor, so it follows the active theme (use text-primary).
 * Masters live in public/brand/ and docs/LOK_LINGU_IDENTITY.md.
 */
type Props = SVGProps<SVGSVGElement> & { variant?: 'full' | 'simple' | 'small' };

const SHAPES = {
  full: { shackle: 'M27 44 V30 A23 23 0 0 1 73 30 V44 H64 V30 A14 14 0 0 0 36 30 V44 Z', body: 'M26 38 H74 A14 14 0 0 1 88 52 V76 A14 14 0 0 1 74 90 H72 L73 100 L56 90 H26 A14 14 0 0 1 12 76 V52 A14 14 0 0 1 26 38 Z M 52.48 52.52 L 65.70 56.55 L 52.82 61.15 C 53.05 64.60 54.20 69.20 53.05 73.80 C 51.90 79.55 46.15 83.58 38.10 83.00 L 25.45 85.30 L 28.90 77.83 C 32.35 72.65 34.65 66.90 35.80 61.15 A 9.77 9.77 0 0 1 52.48 52.52 Z M 48.11 55.40 A 1.95 1.95 0 1 0 44.20 55.40 A 1.95 1.95 0 1 0 48.11 55.40 Z M75.08 49.46 A10.6 10.6 0 0 1 75.08 63.64 L72.55 61.37 A7.2 7.2 0 0 0 72.55 51.73 Z M80.22 45.62 A17 17 0 0 1 80.22 67.48 L77.62 65.29 A13.6 13.6 0 0 0 77.62 47.81 Z' },
  simple: { shackle: 'M27 44 V30 A23 23 0 0 1 73 30 V44 H64 V30 A14 14 0 0 0 36 30 V44 Z', body: 'M26 38 H74 A14 14 0 0 1 88 52 V76 A14 14 0 0 1 74 90 H72 L73 100 L56 90 H26 A14 14 0 0 1 12 76 V52 A14 14 0 0 1 26 38 Z M 52.48 52.52 L 65.70 56.55 L 52.82 61.15 C 53.05 64.60 54.20 69.20 53.05 73.80 C 51.90 79.55 46.15 83.58 38.10 83.00 L 25.45 85.30 L 28.90 77.83 C 32.35 72.65 34.65 66.90 35.80 61.15 A 9.77 9.77 0 0 1 52.48 52.52 Z M 48.11 55.40 A 1.95 1.95 0 1 0 44.20 55.40 A 1.95 1.95 0 1 0 48.11 55.40 Z' },
  small: { shackle: 'M27 44 V30 A23 23 0 0 1 73 30 V44 H62 V30 A12 12 0 0 0 38 30 V44 Z', body: 'M26 38 H74 A14 14 0 0 1 88 52 V76 A14 14 0 0 1 74 90 H72 L73 100 L56 90 H26 A14 14 0 0 1 12 76 V52 A14 14 0 0 1 26 38 Z M 52.93 52.07 L 66.96 56.34 L 53.30 61.22 C 53.54 64.88 54.76 69.76 53.54 74.64 C 52.32 80.74 46.22 85.01 37.68 84.40 L 24.26 86.84 L 27.92 78.91 C 31.58 73.42 34.02 67.32 35.24 61.22 A 10.37 10.37 0 0 1 52.93 52.07 Z' },
} as const;

export function LokLinguMark({ variant = 'full', ...props }: Props) {
  const s = SHAPES[variant];
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label="Lok Lingu" fill="currentColor" {...props}>
      <path d={s.shackle} />
      <path d={s.body} fillRule="evenodd" />
    </svg>
  );
}
