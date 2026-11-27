import { useEffect, useRef } from 'react';
import { animate } from 'animejs';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatter?: (val: number) => string;
  prefix?: string;
  suffix?: string;
  style?: React.CSSProperties;
  className?: string;
}

export function AnimatedCounter({
  value,
  duration = 1600,
  formatter,
  prefix = '',
  suffix = '',
  style,
  className = '',
}: AnimatedCounterProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!spanRef.current) return;

    const holder = { count: 0 };
    const anim = animate(holder, {
      count: value,
      duration,
      ease: 'outExpo',
      onUpdate: () => {
        if (!spanRef.current) return;
        const current = Math.round(holder.count);
        const formatted = formatter ? formatter(current) : current.toLocaleString('id-ID');
        spanRef.current.textContent = `${prefix}${formatted}${suffix}`;
      },
    });

    return () => {
      try {
        if (typeof (anim as any).pause === 'function') (anim as any).pause();
      } catch {
        // safe
      }
    };
  }, [value, duration, formatter, prefix, suffix]);

  const initialText = formatter ? formatter(0) : '0';

  return (
    <span ref={spanRef} style={style} className={className}>
      {prefix}{initialText}{suffix}
    </span>
  );
}
