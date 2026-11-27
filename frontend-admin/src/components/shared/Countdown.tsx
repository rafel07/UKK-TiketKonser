import React, { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import gsap from 'gsap';
import { COLORS, RADIUS } from '../../theme/tokens';
import { MOTION_DURATION, MOTION_EASING, prefersReducedMotion } from '../../theme/motion';

interface CountdownProps {
  initialSeconds?: number;
  expiresAt?: string | number | Date;
  label?: string;
  onExpire?: () => void;
  compact?: boolean;
}

export const Countdown: React.FC<CountdownProps> = ({
  initialSeconds = 15 * 60,
  expiresAt,
  label = 'Batas waktu bayar',
  onExpire,
  compact = false,
}) => {
  const computeRemaining = () => {
    if (expiresAt) {
      const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
      return Math.max(0, diff);
    }
    return Math.max(0, initialSeconds);
  };

  const [secondsLeft, setSecondsLeft] = useState<number>(computeRemaining);
  const digitRef = useRef<HTMLSpanElement | null>(null);
  const expiredCalledRef = useRef(false);

  useEffect(() => {
    setSecondsLeft(computeRemaining());
    expiredCalledRef.current = false;
  }, [expiresAt, initialSeconds]);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        const next = expiresAt ? computeRemaining() : Math.max(0, prev - 1);
        if (next <= 0 && !expiredCalledRef.current) {
          expiredCalledRef.current = true;
          onExpire?.();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  useEffect(() => {
    if (!digitRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        digitRef.current,
        { y: -4, opacity: 0.7 },
        { y: 0, opacity: 1, duration: MOTION_DURATION.fast, ease: MOTION_EASING.standard }
      );
    });
    return () => ctx.revert();
  }, [secondsLeft]);

  const isCritical = secondsLeft > 0 && secondsLeft <= 120; // Last 2 minutes -> red
  const isExpired = secondsLeft <= 0;

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formatted =
    hrs > 0
      ? `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const bg = isExpired || isCritical ? COLORS.dangerBg : COLORS.warningBg;
  const fg = isExpired || isCritical ? COLORS.danger : '#b45309';
  const border = isExpired || isCritical ? '#fca5a5' : '#fde68a';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 6 : 10,
        padding: compact ? '4px 10px' : '8px 14px',
        borderRadius: RADIUS.lg,
        backgroundColor: bg,
        color: fg,
        border: `1px solid ${border}`,
        fontWeight: 700,
        fontSize: compact ? 12 : 14,
      }}
      role="timer"
      aria-live="polite"
    >
      <Clock size={compact ? 14 : 16} />
      {!compact && <span style={{ fontWeight: 600 }}>{label}:</span>}
      <span
        ref={digitRef}
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 800,
          letterSpacing: '0.04em',
        }}
      >
        {isExpired ? '00:00 (Expired)' : formatted}
      </span>
    </div>
  );
};
