import { useEffect, useRef, useState } from 'react';
import { createTimer, animate } from 'animejs';
import { QrCode, RefreshCw, ShieldCheck } from 'lucide-react';

interface DynamicQRTokenProps {
  ticketCode?: string;
  refreshSeconds?: number;
}

export function DynamicQRToken({
  ticketCode = 'ARTX-99824-VIP',
  refreshSeconds = 45,
}: DynamicQRTokenProps) {
  const [remainingSec, setRemainingSec] = useState(refreshSeconds);
  const [tokenSuffix, setTokenSuffix] = useState('8832');
  const [iteration, setIteration] = useState(1);
  const circleRef = useRef<SVGCircleElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const durationMs = refreshSeconds * 1000;
    const radius = 18;
    const circumference = 2 * Math.PI * radius;

    // Anime.js v4 timer
    const timer = createTimer({
      duration: durationMs,
      loop: true,
      onUpdate: (self: any) => {
        const prog = self.progress ?? 0;
        const currentMs = durationMs * (1 - prog);
        setRemainingSec(Math.max(0, Math.ceil(currentMs / 1000)));

        if (circleRef.current) {
          circleRef.current.style.strokeDashoffset = String(circumference * prog);
        }
      },
      onLoop: () => {
        // Generate new 4-digit security code on each cycle
        const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
        setTokenSuffix(randomCode);
        setIteration((prev) => prev + 1);

        // Flash badge animation on loop
        if (badgeRef.current) {
          animate(badgeRef.current, {
            scale: [1.2, 1],
            backgroundColor: ['#10b981', '#0f172a'],
            duration: 600,
            ease: 'outBack(2)',
          });
        }
      },
    });

    return () => {
      try {
        if (typeof (timer as any).pause === 'function') (timer as any).pause();
      } catch {
        // safe
      }
    };
  }, [refreshSeconds]);

  const radius = 18;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1.5px solid var(--border-light, #e2e8f0)',
        borderRadius: 16,
        padding: '16px 20px',
        boxShadow: 'var(--shadow-md, 0 4px 12px rgba(0,0,0,0.06))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 14,
        marginTop: 14,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          ref={badgeRef}
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: '#0f172a',
            color: '#10b981',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <QrCode size={22} />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#10b981', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              DYNAMIC SECURITY TOKEN
            </span>
            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>&bull; Active #{iteration}</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 900, fontFamily: 'var(--font-mono, monospace)', color: 'var(--text-main, #0f172a)' }}>
            {ticketCode}-{tokenSuffix}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
            <ShieldCheck size={13} color="#10b981" />
            <span>Anti-screenshot verification token aktif</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Animated Countdown Progress Ring */}
        <div style={{ position: 'relative', width: 44, height: 44 }}>
          <svg width={44} height={44} style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx={22}
              cy={22}
              r={radius}
              stroke="#e2e8f0"
              strokeWidth={3.5}
              fill="transparent"
            />
            <circle
              ref={circleRef}
              cx={22}
              cy={22}
              r={radius}
              stroke="#10b981"
              strokeWidth={3.5}
              strokeDasharray={circumference}
              strokeDashoffset={0}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 800,
              color: '#0f172a',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {remainingSec}s
          </div>
        </div>

        <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Refresh Timer</div>
          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981', display: 'flex', alignItems: 'center', gap: 3 }}>
            <RefreshCw size={11} className="rotate-icon" /> Auto-sync
          </div>
        </div>
      </div>
    </div>
  );
}
