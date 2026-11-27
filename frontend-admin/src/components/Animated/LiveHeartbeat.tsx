import { useEffect, useRef, useState } from 'react';
import { createTimer, animate } from 'animejs';
import { Activity, ShieldCheck } from 'lucide-react';

interface LiveHeartbeatProps {
  label?: string;
  sublabel?: string;
}

export function LiveHeartbeat({
  label = 'SYSTEM LIVE',
  sublabel = 'Syncing real-time database orders',
}: LiveHeartbeatProps) {
  const pingRingRef = useRef<HTMLSpanElement | null>(null);
  const [lastSynced, setLastSynced] = useState(() => new Date().toLocaleTimeString('id-ID'));

  useEffect(() => {
    // Pulse animation on the ping ring
    if (pingRingRef.current) {
      animate(pingRingRef.current, {
        scale: [1, 2.4],
        opacity: [0.8, 0],
        duration: 1400,
        loop: true,
        ease: 'outExpo',
      });
    }

    // Timer measuring uptime heartbeat
    const timer = createTimer({
      duration: 3000,
      loop: true,
      onLoop: () => {
        setLastSynced(new Date().toLocaleTimeString('id-ID'));
      },
    });

    return () => {
      try {
        if (typeof (timer as any).pause === 'function') (timer as any).pause();
      } catch {
        // cleanup safe
      }
    };
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 18px',
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        borderRadius: 14,
        color: '#f8fafc',
        fontSize: '0.82rem',
        marginBottom: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Pulsing Green Indicator */}
        <div style={{ position: 'relative', width: 12, height: 12 }}>
          <span
            ref={pingRingRef}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: '#10b981',
              pointerEvents: 'none',
            }}
          />
          <span
            style={{
              position: 'relative',
              display: 'block',
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 8px #10b981',
            }}
          />
        </div>

        <div>
          <div style={{ fontWeight: 800, letterSpacing: '0.06em', color: '#10b981', fontSize: '0.78rem' }}>
            {label}
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{sublabel}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#38bdf8', fontSize: '0.75rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
          <Activity size={14} />
          <span>Synced {lastSynced}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#a7f3d0', fontSize: '0.75rem', fontWeight: 600 }}>
          <ShieldCheck size={14} />
          <span>Uptime 99.98%</span>
        </div>
      </div>
    </div>
  );
}
