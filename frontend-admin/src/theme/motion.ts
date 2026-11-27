/**
 * CONCERTIX SHARED MOTION CONFIG (WEB - GSAP)
 * Identical timing & easing curves to mobile-app/src/theme/motion.ts
 */

export const MOTION_DURATION = {
  fast: 0.2,
  base: 0.4,
  slow: 0.8,
} as const;

export const MOTION_EASING = {
  standard: 'power3.out',
  standardCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
  snappy: 'back.out(1.4)',
  smoothInOut: 'power2.inOut',
} as const;

export const MOTION_STAGGER = {
  tight: 0.05,
  base: 0.08,
  relaxed: 0.12,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
