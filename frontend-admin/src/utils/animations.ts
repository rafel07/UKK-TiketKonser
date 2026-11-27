import { animate, createTimer, stagger } from 'animejs';

/**
 * Animate numeric counter counting up from 0 (or start) to end value smoothly.
 */
export function animateCounter(
  targetElement: HTMLElement | null,
  endValue: number,
  formatter?: (val: number) => string,
  duration = 1800
) {
  if (!targetElement) return;

  const obj = { value: 0 };
  animate(obj, {
    value: endValue,
    duration,
    ease: 'outExpo',
    onUpdate: () => {
      const rounded = Math.round(obj.value);
      targetElement.textContent = formatter ? formatter(rounded) : rounded.toLocaleString('id-ID');
    },
  });
}

/**
 * Staggered entrance animation for multiple elements (cards, list items, etc.)
 */
export function animateStaggerEntrance(
  selectorOrElements: string | HTMLElement[] | NodeListOf<HTMLElement>,
  delayOffset = 80,
  duration = 800
) {
  return animate(selectorOrElements, {
    opacity: [0, 1],
    translateY: [24, 0],
    scale: [0.96, 1],
    delay: stagger(delayOffset, { start: 100 }),
    ease: 'outBack(1.4)',
    duration,
  });
}

/**
 * Smooth floating pulse animation using Anime.js timer / loop
 */
export function animateFloat(
  target: string | HTMLElement,
  yDistance = 8,
  duration = 2600
) {
  return animate(target, {
    translateY: [-yDistance, yDistance],
    alternate: true,
    loop: true,
    ease: 'inOutQuad',
    duration,
  });
}

/**
 * Creates an interactive Anime.js Timer with progress callback.
 */
export function createProgressTimer(
  durationMs: number,
  onTick: (progress: number, remainingMs: number) => void,
  onComplete?: () => void
) {
  return createTimer({
    duration: durationMs,
    loop: false,
    onUpdate: (self: any) => {
      const progress = self.progress; // 0 to 1
      const remainingMs = Math.max(0, durationMs * (1 - progress));
      onTick(progress, remainingMs);
    },
    onComplete,
  });
}
