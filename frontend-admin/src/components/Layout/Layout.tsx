import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../Sidebar/Sidebar';
import { Bell, Search, Clock } from 'lucide-react';
import { animate, createTimer } from 'animejs';
import './Layout.css';

export function Layout() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const bellRef = useRef<HTMLButtonElement | null>(null);
  const pulseRef = useRef<HTMLSpanElement | null>(null);
  const [timeString, setTimeString] = useState(() => new Date().toLocaleTimeString('id-ID'));

  // Smooth Anime.js page transition whenever route changes
  useEffect(() => {
    if (mainRef.current) {
      animate(mainRef.current.children, {
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 550,
        ease: 'outExpo',
      });
    }
  }, [location.pathname]);

  // Live Anime.js timer clock & pulse indicator in Topbar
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
        // safe
      }
    };
  }, []);

  const handleBellClick = () => {
    if (bellRef.current) {
      animate(bellRef.current, {
        rotate: [0, -18, 18, -12, 12, 0],
        scale: [1, 1.15, 1],
        duration: 600,
        ease: 'outQuad',
      });
    }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-wrapper">
        <header className="topbar glass">
          <div className="search-bar">
            <Search size={20} className="text-muted" />
            <input type="text" placeholder="Search anything..." />
          </div>
          
          <div className="topbar-actions">
            {/* Live Console Clock Pill */}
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

            <button ref={bellRef} onClick={handleBellClick} className="icon-btn" title="Notifikasi">
              <Bell size={20} />
              <span className="badge-dot"></span>
            </button>
            <div className="user-profile">
              <div className="avatar">A</div>
              <div className="user-info">
                <span className="user-name">Admin</span>
                <span className="user-role">Super Admin</span>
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
