import { AccessibilityInfo, Easing, Platform } from 'react-native';

/**
 * CONCERTIX SHARED MOTION CONFIG (MOBILE - React Native Animated)
 * Identical timing & cubic-bezier easing to frontend-admin/src/theme/motion.ts
 */

export const MOTION_DURATION = {
  fast: 200,
  base: 400,
  slow: 800,
} as const;

// Equivalent to GSAP power3.out -> cubic-bezier(0.22, 1, 0.36, 1)
export const MOTION_EASING = {
  standard: Easing.bezier(0.22, 1, 0.36, 1),
  snappy: Easing.out(Easing.back(1.4)),
  smoothInOut: Easing.inOut(Easing.ease),
} as const;

export const MOTION_STAGGER = {
  tight: 50,
  base: 80,
  relaxed: 120,
} as const;

export async function getReduceMotionEnabled(): Promise<boolean> {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return await AccessibilityInfo.isReduceMotionEnabled();
  } catch {
    return false;
  }
}
