import { Link } from 'react-router-dom';
import { Calendar, Ticket, ShoppingBag, ArrowRight, Sparkles, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function UserDashboard() {
  const { user } = useAuth();
  const userName = user?.name ? user.name.split(' ')[0] : 'Sobat TixY';

  const recommendedEvents = [
    {
      id: '3',
      title: 'Ammarul vs Jeka - Combat Showbiz',
      date: '29 Agu 2026',
      location: 'Tennis Indoor Senayan, Jakarta',
      price: 'Rp500.000',
      image: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=600&auto=format&fit=crop',
      badge: 'Hot Match',
    },
    {
      id: '2',
      title: 'Coldplay: Music of the Spheres',
      date: '15 Nov 2026',
      location: 'Gelora Bung Karno, Jakarta',
      price: 'Rp1.200.000',
      image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=600&auto=format&fit=crop',
      badge: 'Selling Fast',
    },
    {
      id: '4',
      title: 'Djakarta Warehouse Project 2026',
      date: '11-13 Des 2026',
      location: 'JIExpo Kemayoran, Jakarta',
      price: 'Rp950.000',
      image: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=600&auto=format&fit=crop',
      badge: 'Festival',
    },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* 1. Greeting Header */}
      <div className="glass-card mb-4" style={{
        padding: '2rem 2.25rem',
        borderRadius: 24,
        background: 'linear-gradient(135deg, rgba(253, 184, 39, 0.12) 0%, rgba(15, 23, 42, 0.8) 100%)',
        border: '1px solid rgba(253, 184, 39, 0.25)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 999, background: 'rgba(253, 184, 39, 0.15)', color: '#FDB827', fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
            <Sparkles size={14} /> USER DASHBOARD
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>
            Halo, {userName} 👋
          </h1>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '1.05rem' }}>
            Selamat datang di TixY. Kelola tiket, pantau event mendatang, dan riwayat pesanan Anda di sini.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/events" className="btn btn-warning" style={{ padding: '0.75rem 1.5rem', fontWeight: 700 }}>
            Jelajahi Event
          </Link>
          <Link to="/tickets" className="btn btn-secondary" style={{ padding: '0.75rem 1.25rem' }}>
            Semua Tiket
          </Link>
        </div>
      </div>

      {/* Grid Overview: Upcoming Event + Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* 2. Upcoming Event Card (Featured) */}
        <div className="glass-card" style={{
          padding: '1.75rem',
          borderRadius: 20,
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 140,
            height: 140,
            background: 'radial-gradient(circle, rgba(253, 184, 39, 0.15) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}></div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 1, color: '#FDB827', fontWeight: 700 }}>
              ★ Upcoming Event
            </span>
            <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              Confirmed
            </span>
          </div>

          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '0 0 10px 0' }}>
            Ammarul vs Jeka
          </h2>

          <div style={{ display: 'grid', gap: 8, color: '#cbd5e1', fontSize: '0.92rem', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} color="#FDB827" />
              <span>29 August 2026 • 19:00 WIB</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={16} color="#FDB827" />
              <span>Tennis Indoor Senayan, Jakarta</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ticket size={16} color="#FDB827" />
              <strong>VIP • Seat A12</strong>
            </div>
          </div>

          <Link
            to="/tickets/TIX-1001"
            className="btn btn-warning"
            style={{ width: '100%', textAlign: 'center', fontWeight: 700, padding: '0.75rem' }}
          >
            Lihat Tiket
          </Link>
        </div>

        {/* 3. My Tickets Summary */}
        <div className="glass-card" style={{
          padding: '1.75rem',
          borderRadius: 20,
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 1, color: '#94a3b8', fontWeight: 700 }}>
                My Tickets
              </span>
              <Ticket size={20} color="#3b82f6" />
            </div>

            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: 4 }}>
              3 <span style={{ fontSize: '1.1rem', fontWeight: 600, color: '#94a3b8' }}>Active Tickets</span>
            </div>

            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 16 }}>
              Semua e-tiket resmi Anda siap discan di pintu masuk konser.
            </p>
          </div>

          <Link
            to="/tickets"
            className="btn btn-secondary"
            style={{ width: '100%', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}
          >
            Lihat Semua <ArrowRight size={16} />
          </Link>
        </div>

        {/* 4. Recent Orders Summary */}
        <div className="glass-card" style={{
          padding: '1.75rem',
          borderRadius: 20,
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 1, color: '#94a3b8', fontWeight: 700 }}>
                Recent Orders
              </span>
              <ShoppingBag size={20} color="#10b981" />
            </div>

            <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>ORD-2026-001</span>
                <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>PAID</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Ammarul vs Jeka • 1x VIP</div>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>ORD-2025-007</span>
                <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>PAID</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Lara Fest 2026 • 2x Festival</div>
            </div>
          </div>

          <Link
            to="/orders"
            className="btn btn-secondary"
            style={{ width: '100%', textAlign: 'center', marginTop: 16, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}
          >
            Riwayat Pesanan <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* 5. Recommended Events */}
      <div style={{ marginTop: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>
              Recommended Events
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
              Konser dan festival terpopuler yang mungkin Anda sukai
            </p>
          </div>
          <Link to="/events" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
            Lihat Katalog Lengkap
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {recommendedEvents.map((evt) => (
            <div key={evt.id} className="glass-card" style={{
              borderRadius: 18,
              overflow: 'hidden',
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              transition: 'transform 0.2s ease',
            }}>
              <div style={{ position: 'relative', height: 180, width: '100%' }}>
                <img
                  src={evt.image}
                  alt={evt.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span className="badge" style={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  background: 'rgba(0, 0, 0, 0.65)',
                  backdropFilter: 'blur(8px)',
                  color: '#FDB827',
                  border: '1px solid rgba(253, 184, 39, 0.3)',
                  fontWeight: 700,
                }}>
                  {evt.badge}
                </span>
              </div>

              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 8 }}>
                    {evt.title}
                  </h3>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> {evt.date}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} /> {evt.location}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Mulai dari</span>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FDB827' }}>{evt.price}</div>
                  </div>
                  <Link to={`/events/${evt.id}`} className="btn btn-warning" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: 700 }}>
                    Pilih Tiket
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
