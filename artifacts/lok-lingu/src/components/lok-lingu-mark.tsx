import type { SVGProps } from 'react';

/**
 * Lok Lingu mark: the real Lok owl (keyhole beak, from the Lok brand kit,
 * unchanged) inside a speech bubble. Idea: the owl that keeps the key speaks.
 * Body draws in currentColor, eyes and keyhole in the theme's primary color.
 * Masters: public/brand/, notes: docs/LOK_LINGU_IDENTITY.md.
 */
type Props = SVGProps<SVGSVGElement> & { variant?: 'full' | 'small' };

const SHAPES = {
  full: {
    bubble: 'M16.56 75.11 A45 45 0 1 1 33.14 86.72 L15 97 Z M13 45 A37 37 0 1 0 87 45 A37 37 0 1 0 13 45 Z',
    place: 'translate(20.00 15.10) scale(0.6)',
    body: 'M50 36 C43 32 28 23 13 8 C7 14 4 23 7 32 C9 38 0 48 3 60 C6 79 24 95 41 95 C44 95 47 95 50 95 C53 95 56 95 59 95 C76 95 94 79 97 60 C100 48 91 38 93 32 C96 23 93 14 87 8 C72 23 57 32 50 36 Z M16 53 A13.5 13.5 0 1 0 43 53 A13.5 13.5 0 1 0 16 53 Z M57 53 A13.5 13.5 0 1 0 84 53 A13.5 13.5 0 1 0 57 53 Z M52 63.92 A4.4 4.4 0 1 0 48 63.92 L46.3 73.5 L53.7 73.5 Z',
    eyes: 'M24.9 54.8 A6.4 6.4 0 1 0 37.7 54.8 A6.4 6.4 0 1 0 24.9 54.8 Z M62.3 54.8 A6.4 6.4 0 1 0 75.1 54.8 A6.4 6.4 0 1 0 62.3 54.8 Z',
    key: 'M52 63.92 A4.4 4.4 0 1 0 48 63.92 L46.3 73.5 L53.7 73.5 Z',
  },
  small: {
    bubble: 'M16.56 75.11 A45 45 0 1 1 33.14 86.72 L15 97 Z M15 45 A35 35 0 1 0 85 45 A35 35 0 1 0 15 45 Z',
    place: 'translate(19.00 14.07) scale(0.62)',
    body: 'M50 36 C43 32 28 23 13 8 C7 14 4 23 7 32 C9 38 0 48 3 60 C6 79 24 95 41 95 C44 95 47 95 50 95 C53 95 56 95 59 95 C76 95 94 79 97 60 C100 48 91 38 93 32 C96 23 93 14 87 8 C72 23 57 32 50 36 Z M16 53 A13.5 13.5 0 1 0 43 53 A13.5 13.5 0 1 0 16 53 Z M57 53 A13.5 13.5 0 1 0 84 53 A13.5 13.5 0 1 0 57 53 Z M52.6 64.96 A5.6 5.6 0 1 0 47.4 64.96 L45.2 79 L54.8 79 Z',
    eyes: 'M23.4 54.5 A7.6 7.6 0 1 0 38.6 54.5 A7.6 7.6 0 1 0 23.4 54.5 Z M61.4 54.5 A7.6 7.6 0 1 0 76.6 54.5 A7.6 7.6 0 1 0 61.4 54.5 Z',
    key: 'M52.6 64.96 A5.6 5.6 0 1 0 47.4 64.96 L45.2 79 L54.8 79 Z',
  },
} as const;

export function LokLinguMark({ variant = 'full', ...props }: Props) {
  const s = SHAPES[variant];
  const accent = 'hsl(var(--primary))';
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label="Lok Lingu" fill="currentColor" {...props}>
      <path d={s.bubble} fillRule="evenodd" />
      <g transform={s.place}>
        <path d={s.body} fillRule="evenodd" />
        <path className="lok-mark-eyes" d={s.eyes} fill={accent} />
        <path className="lok-mark-key" d={s.key} fill={accent} />
      </g>
    </svg>
  );
}
