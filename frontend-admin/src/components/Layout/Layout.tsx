import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../Sidebar/Sidebar';
import { Clock, Shield } from 'lucide-react';
import { animate, createTimer } from 'animejs';
import { useAuth } from '../../context/AuthContext';
import './Layout.css';

export function Layout() {
  const location = useLocation();
  const { user } = useAuth();
  const mainRef = useRef<HTMLElement | null>(null);
  const pulseRef = useRef<HTMLSpanElement | null>(null);
  const [timeString, setTimeString] = useState(() => new Date().toLocaleTimeString('id-ID'));

  useEffect(() => {
    if (mainRef.current) {
      animate(mainRef.current.children, {
        opacity: [0, 1],
        duration: 350,
        ease: 'outExpo',
      });
    }
  }, [location.pathname]);

  useEffect(() => {
    if (pulseRef.current) {
      animate(pulseRef.current, {
        scale: [1, 2.2],
        opacity: [0.85, 0],
        duration: 1400,
        loop: true,
        ease: 'outExpo',
      });
    }

    const timer = createTimer({
      duration: 1000,
      loop: true,
      onLoop: () => {
        setTimeString(new Date().toLocaleTimeString('id-ID'));
      },
    });

    return () => {
      try {
        if (typeof (timer as any).pause === 'function') (timer as any).pause();
      } catch {
        return;
      }
    };
  }, []);

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-wrapper">
        <header className="topbar glass">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={18} color="var(--blue-700)" />
            <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.95rem' }}>
              Panel Manajemen Concertix
            </span>
          </div>

          <div className="topbar-actions">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#059669',
              }}
            >
              <span style={{ position: 'relative', width: 8, height: 8, display: 'inline-block' }}>
                <span
                  ref={pulseRef}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    background: '#10b981',
                  }}
                />
                <span
                  style={{
                    position: 'relative',
                    display: 'block',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#10b981',
                  }}
                />
              </span>
              <Clock size={13} />
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{timeString}</span>
            </div>

            <div className="user-profile">
              <div className="avatar">{user?.name?.charAt(0).toUpperCase() || 'A'}</div>
              <div className="user-info">
                <span className="user-name">{user?.name || 'Admin'}</span>
                <span className="user-role">{user?.role || 'ADMIN'}</span>
              </div>
            </div>
          </div>
        </header>

        <main ref={mainRef} className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
