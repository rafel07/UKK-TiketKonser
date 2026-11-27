import { useEffect, useRef, useState } from 'react';
import { createTimer, animate } from 'animejs';
import { Clock, Zap } from 'lucide-react';

interface LiveTimerWidgetProps {
  title?: string;
  subtitle?: string;
  initialSeconds?: number;
  onTimerEnd?: () => void;
  compact?: boolean;
}

export function LiveTimerWidget({
  title = 'PRESALE FLASH SALE',
  subtitle = 'Harga early-bird berakhir dalam:',
  initialSeconds = 3600 * 4 + 1800, // 4 hours 30 mins
  compact = false,
}: LiveTimerWidgetProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [progressPercent, setProgressPercent] = useState(1);
  const circleRef = useRef<SVGCircleElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Pulse animation on badge using Anime.js
    if (badgeRef.current) {
      animate(badgeRef.current, {
        scale: [1, 1.05, 1],
        duration: 2200,
        loop: true,
        ease: 'inOutQuad',
      });
    }

    const durationMs = initialSeconds * 1000;

    // Anime.js v4 createTimer
    const timer = createTimer({
      duration: durationMs,
      loop: true,
      onUpdate: (self: any) => {
        const prog = self.progress ?? 0;
        const currentMs = durationMs * (1 - prog);
        const remSec = Math.max(0, Math.floor(currentMs / 1000));
        setSecondsLeft(remSec);
        setProgressPercent(1 - prog);

        if (circleRef.current) {
          const circumference = 2 * Math.PI * 22; // radius 22
          circleRef.current.style.strokeDashoffset = String(circumference * prog);
        }
      },
    });

    return () => {
      try {
        if (typeof (timer as any).pause === 'function') (timer as any).pause();
      } catch {
        // cleanup safe
      }
    };
  }, [initialSeconds]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  if (compact) {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          background: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(234, 179, 8, 0.4)',
          borderRadius: 30,
          padding: '6px 14px',
          color: '#ffffff',
          fontSize: '0.82rem',
          fontWeight: 700,
        }}
      >
        <span
          ref={badgeRef}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: 'var(--yellow-400, #facc15)',
            color: '#0f172a',
          }}
        >
          <Zap size={12} fill="#0f172a" />
        </span>
        <span style={{ color: '#fbbf24' }}>{title}:</span>
        <span style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '0.05em' }}>
          {pad(hours)}:{pad(minutes)}:{pad(seconds)}
        </span>
      </div>
    );
  }

  const radius = 22;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 58, 138, 0.75) 100%)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(250, 204, 21, 0.35)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25), 0 0 16px rgba(250, 204, 21, 0.15)',
        borderRadius: 20,
        padding: '16px 20px',
        color: '#ffffff',
        marginTop: 18,
        maxWidth: 420,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            ref={badgeRef}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: '#facc15',
              color: '#0f172a',
            }}
          >
            <Clock size={14} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#facc15', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {title}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{subtitle}</div>
          </div>
        </div>

        {/* Animated Radial SVG Progress Ring */}
        <div style={{ position: 'relative', width: 54, height: 54 }}>
          <svg width={54} height={54} style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx={27}
              cy={27}
              r={radius}
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth={4}
              fill="transparent"
            />
            <circle
              ref={circleRef}
              cx={27}
              cy={27}
              r={radius}
              stroke="#facc15"
              strokeWidth={4}
              strokeDasharray={circumference}
              strokeDashoffset={0}
              strokeLinecap="round"
              fill="transparent"
              style={{ transition: 'stroke-dashoffset 0.1s linear' }}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.68rem',
              fontWeight: 800,
              color: '#facc15',
            }}
          >
            {Math.round(progressPercent * 100)}%
          </div>
        </div>
      </div>

      {/* Countdown Digits */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 10,
            padding: '6px 12px',
            textAlign: 'center',
            minWidth: 52,
          }}
        >
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ffffff', fontVariantNumeric: 'tabular-nums' }}>
            {pad(hours)}
          </div>
          <div style={{ fontSize: '0.65rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Jam</div>
        </div>
        <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#facc15' }}>:</span>
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 10,
            padding: '6px 12px',
            textAlign: 'center',
            minWidth: 52,
          }}
        >
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ffffff', fontVariantNumeric: 'tabular-nums' }}>
            {pad(minutes)}
          </div>
          <div style={{ fontSize: '0.65rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Menit</div>
        </div>
        <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#facc15' }}>:</span>
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(250, 204, 21, 0.3)',
            borderRadius: 10,
            padding: '6px 12px',
            textAlign: 'center',
            minWidth: 52,
          }}
        >
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#facc15', fontVariantNumeric: 'tabular-nums' }}>
            {pad(seconds)}
          </div>
          <div style={{ fontSize: '0.65rem', color: '#facc15', textTransform: 'uppercase', fontWeight: 700 }}>Detik</div>
        </div>
      </div>
    </div>
  );
}
