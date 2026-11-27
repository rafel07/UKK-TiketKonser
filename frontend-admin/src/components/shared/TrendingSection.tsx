import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Flame, MapPin } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COLORS, RADIUS } from '../../theme/tokens';
import { MOTION_DURATION, MOTION_EASING, MOTION_STAGGER, prefersReducedMotion } from '../../theme/motion';
import { formatIDR, INITIAL_EVENTS } from '../../services/eventData';
import { StatusBadge, getSlotBadgeInfo } from './StatusBadge';
import { ConcertCardSkeleton } from './Skeleton';

gsap.registerPlugin(ScrollTrigger);

export interface TrendingConcert {
  id: number | string;
  rank: number;
  title: string;
  location: string;
  event_date: string;
  banner_url: string | null;
  min_price: number;
  total_quota: number;
  remaining_quota: number;
  sold_recent: number;
}

export const TrendingSection: React.FC = () => {
  const [items, setItems] = useState<TrendingConcert[]>([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch('http://localhost:3000/api/concerts/trending?limit=3')
      .then((res) => res.json())
      .then((json) => {
        if (!mounted) return;
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setItems(json.data);
        } else {
          // Graceful fallback from INITIAL_EVENTS if DB has no recent sales yet
          const fallback: TrendingConcert[] = INITIAL_EVENTS.filter((e) => e.isPopular || e.isSellingFast)
            .slice(0, 3)
            .map((ev, idx) => {
              const totals = ev.ticketCategories.reduce(
                (acc, c) => {
                  acc.q += c.quota;
                  acc.s += c.sold;
                  return acc;
                },
                { q: 0, s: 0 }
              );
              return {
                id: ev.id,
                rank: idx + 1,
                title: ev.title,
                location: ev.venueName || ev.location,
                event_date: ev.dateFormatted,
                banner_url: ev.posterImage,
                min_price: ev.priceStart,
                total_quota: totals.q,
                remaining_quota: Math.max(0, totals.q - totals.s),
                sold_recent: Math.max(24, Math.round(totals.s * 0.25)),
              };
            })
            .filter((it) => it.remaining_quota > 0);
          setItems(fallback);
        }
      })
      .catch(() => {
        if (mounted) setItems([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (loading || items.length === 0 || !sectionRef.current) return;
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.trending-rank-card', {
        opacity: 0,
        y: 24,
        duration: MOTION_DURATION.base,
        stagger: MOTION_STAGGER.base,
        ease: MOTION_EASING.standard,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [loading, items.length]);

  if (!loading && items.length === 0) {
    return null;
  }

  return (
    <section ref={sectionRef} className="section-container" id="trending">
      <div className="section-header">
        <div>
          <div className="section-pill-tag red">
            <Flame size={14} className="concertix-pulse-badge" /> KONSER TRENDING
          </div>
          <h2 className="section-title">Paling Banyak Diburu Hari Ini</h2>
          <p className="section-subtitle">
            Berdasarkan penjualan 24–72 jam terakhir & sisa kuota yang menipis.
          </p>
        </div>
        <Link to="/events" className="section-view-all-link">
          Lihat Semua Konser &rarr;
        </Link>
      </div>

      {loading ? (
        <div className="concertix-event-cards-grid">
          <ConcertCardSkeleton />
          <ConcertCardSkeleton />
          <ConcertCardSkeleton />
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 20,
          }}
        >
          {items.map((item) => {
            const slotBadge = getSlotBadgeInfo(item.remaining_quota, item.total_quota);
            return (
              <div
                key={item.id}
                className="concertix-event-card trending-rank-card"
                style={{ position: 'relative' }}
              >
                <Link to={`/events/${item.id}`} className="card-poster-wrapper">
                  <img
                    src={
                      item.banner_url ||
                      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=800&auto=format&fit=crop'
                    }
                    alt={item.title}
                    loading="lazy"
                    className="card-poster-img"
                  />
                  <div className="poster-overlay-gradient" />

                  <div className="poster-badges" style={{ justifyContent: 'space-between', right: 12 }}>
                    <span
                      style={{
                        backgroundColor: COLORS.yellow400,
                        color: COLORS.textMain,
                        padding: '4px 10px',
                        borderRadius: RADIUS.full,
                        fontSize: 11,
                        fontWeight: 900,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Flame size={12} className="concertix-pulse-badge" /> Trending #{item.rank}
                    </span>
                    <StatusBadge
                      variant={slotBadge.variant}
                      label={slotBadge.label}
                      pulse={slotBadge.pulse}
                    />
                  </div>
                </Link>

                <div className="card-details-body">
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#dc2626',
                      marginBottom: 6,
                    }}
                  >
                    <Flame size={13} className="concertix-pulse-badge" />
                    <span>{item.sold_recent} tiket terjual hari ini</span>
                  </div>

                  <h3 className="card-event-title">
                    <Link to={`/events/${item.id}`}>{item.title}</Link>
                  </h3>

                  <div className="card-location-row" style={{ marginBottom: 6 }}>
                    <Calendar size={14} className="text-muted" />
                    <span>{item.event_date}</span>
                  </div>
                  <div className="card-location-row">
                    <MapPin size={14} className="text-muted" />
                    <span className="location-name">{item.location}</span>
                  </div>

                  <div className="card-divider" />

                  <div className="card-footer-pricing">
                    <div className="price-stack">
                      <span className="price-label">Mulai dari</span>
                      <span className="price-value">{formatIDR(item.min_price)}</span>
                    </div>
                    <Link
                      to={`/events/${item.id}`}
                      className="btn btn-primary btn-sm card-action-btn"
                      style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}
                    >
                      Beli Tiket <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
