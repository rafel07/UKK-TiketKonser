import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Ticket,
  CreditCard,
  Sparkles,
  MapPin,
  Clock,
  CheckCircle2,
  QrCode,
  Star
} from 'lucide-react';
import { animate, stagger } from 'animejs';
import { useAuth } from '../../context/AuthContext';
import { TicketStore } from '../../services/ticketStore';
import type { ETicket, OrderRecord } from '../../services/ticketStore';
import { formatIDR } from '../../services/eventData';
import { AnimatedCounter } from '../../components/Animated/AnimatedCounter';
import { DynamicQRToken } from '../../components/Animated/DynamicQRToken';
import { FloatingOrbs } from '../../components/Animated/FloatingOrbs';
import { QRModal } from '../../components/shared/QRModal';
import type { QRTicketData } from '../../components/shared/QRModal';
import { Countdown } from '../../components/shared/Countdown';
import { EmptyState } from '../../components/shared/EmptyState';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { UI_LABELS } from '../../theme/tokens';

export function UserDashboard() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'tickets' | 'orders' | 'profile'>('overview');
  const [tickets, setTickets] = useState<ETicket[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [activeQRTicket, setActiveQRTicket] = useState<QRTicketData | null>(null);

  // Profile edit state
  const [profileName, setProfileName] = useState(user?.name || 'Nadindra Putra');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '081234567890');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setTickets(TicketStore.getETickets());
    setOrders(TicketStore.getOrders());

    // Anime.js Staggered Cards
    animate('.user-stat-card', {
      opacity: [0, 1],
      translateY: [20, 0],
      scale: [0.96, 1],
      delay: stagger(80, { start: 100 }),
      duration: 650,
      ease: 'outBack(1.3)',
    });
  }, []);

  const validTickets = tickets.filter(t => t.status === 'VALID');
  const totalSpend = orders
    .filter(o => o.paymentStatus === 'VERIFIED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const nextUpcomingTicket = validTickets[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
      {/* 1. User Hero Profile Banner */}
      <div
        className="concertix-card"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #0a192f 0%, #1e3a8a 100%)',
          color: '#ffffff',
          padding: '2.5rem',
          borderRadius: 24,
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <FloatingOrbs />
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'var(--yellow-400)',
              color: '#0f172a',
              display: 'grid',
              placeItems: 'center',
              fontSize: '2rem',
              fontWeight: 900,
              boxShadow: '0 4px 15px rgba(250, 204, 21, 0.4)',
            }}
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge badge-yellow">MEMBER RESMI CONCERTIX</span>
              <span style={{ fontSize: '0.8rem', color: '#93c5fd' }}>&bull; Akun Terverifikasi</span>
            </div>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>
              Halo, {user?.name || 'Sobat Concertix'}
            </h1>
            <p style={{ color: '#cbd5e1', margin: '4px 0 0 0', fontSize: '0.95rem' }}>
              {user?.email || 'user@tixy.com'} &bull; {user?.phone || '081234567890'}
            </p>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/events" className="btn btn-accent btn-md">
            <Sparkles size={16} /> Jelajahi Konser
          </Link>
          <Link to="/tickets" className="btn btn-white btn-md">
            <Ticket size={16} /> Tiket Saya ({validTickets.length})
          </Link>
        </div>
      </div>

      {/* 2. Dashboard Navigation Tabs Bar */}
      <div
        className="concertix-card"
        style={{
          display: 'flex',
          gap: '0.5rem',
          padding: '0.5rem',
          marginBottom: '2rem',
          overflowX: 'auto',
          background: 'var(--bg-card)',
        }}
      >
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Ringkasan Akun
        </button>
        <button
          className={`tab-btn ${activeTab === 'tickets' ? 'active' : ''}`}
          onClick={() => setActiveTab('tickets')}
        >
          Tiket Aktif ({validTickets.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Riwayat Transaksi ({orders.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Edit Profil & Pengaturan
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Key Metrics Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div className="concertix-card user-stat-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--blue-700)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TIKET AKTIF</span>
                <Ticket size={20} color="var(--blue-700)" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>
                <AnimatedCounter value={validTickets.length} />
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>Siap dipakai di konser</span>
            </div>

            <div className="concertix-card user-stat-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--yellow-400)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL TRANSAKSI</span>
                <CreditCard size={20} color="var(--yellow-600)" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>
                <AnimatedCounter value={orders.length} />
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pesanan terverifikasi</span>
            </div>

            <div className="concertix-card user-stat-card" style={{ padding: '1.5rem', borderLeft: '4px solid #10b981' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL PEMBELIAN</span>
                <CheckCircle2 size={20} color="#10b981" />
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--blue-700)' }}>
                <AnimatedCounter value={totalSpend} formatter={(v) => formatIDR(v)} />
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Midtrans secure pay</span>
            </div>
          </div>

          {/* Next Upcoming Concert Spotlight */}
          {nextUpcomingTicket ? (
            <div
              className="concertix-card upcoming-spotlight-card"
              style={{
                border: '1.5px solid var(--blue-200)',
                background: 'linear-gradient(135deg, #ffffff 0%, var(--blue-50) 100%)',
              }}
            >
              <img
                src={nextUpcomingTicket.posterImage}
                alt={nextUpcomingTicket.eventTitle}
                style={{ width: '100%', height: '100%', minHeight: 220, objectFit: 'cover' }}
              />
              <div className="upcoming-spotlight-body">
                <span className="badge badge-yellow" style={{ width: 'fit-content', marginBottom: 8, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Star size={12} fill="currentColor" /> KONSER ANDA SELANJUTNYA
                </span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 8px 0', color: 'var(--text-main)' }}>
                  {nextUpcomingTicket.eventTitle}
                </h3>
                <div style={{ display: 'flex', gap: '1.25rem', color: 'var(--text-body)', fontSize: '0.9rem', marginBottom: 14, flexWrap: 'wrap' }}>
                  <span><Calendar size={15} style={{ verticalAlign: 'text-bottom' }} /> {nextUpcomingTicket.eventDate}</span>
                  <span><Clock size={15} style={{ verticalAlign: 'text-bottom' }} /> {nextUpcomingTicket.eventTime}</span>
                  <span><MapPin size={15} style={{ verticalAlign: 'text-bottom' }} /> {nextUpcomingTicket.venueName}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="badge badge-blue">{nextUpcomingTicket.categoryName} &bull; {nextUpcomingTicket.seatOrZone}</span>
                  <Link to={`/tickets/${nextUpcomingTicket.id}`} className="btn btn-primary btn-sm">
                    <QrCode size={16} /> Buka E-Ticket Masuk
                  </Link>
                </div>

                {/* Anime.js Timer Dynamic Security Token */}
                <DynamicQRToken
                  ticketCode={nextUpcomingTicket.ticketCode}
                  refreshSeconds={45}
                />
              </div>
            </div>
          ) : (
            <EmptyState
              title={UI_LABELS.emptyTicketsTitle}
              description="Ayo pilih konser musik favoritmu dan amankan tiket resminya!"
              ctaLabel="Jelajahi Event"
              ctaTo="/events"
            />
          )}

          {/* Pending Orders with Countdown */}
          {orders.filter((o) => o.paymentStatus === 'PENDING').length > 0 && (
            <div className="concertix-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 12 }}>Menunggu Pembayaran</h3>
              <div style={{ display: 'grid', gap: 12 }}>
                {orders
                  .filter((o) => o.paymentStatus === 'PENDING')
                  .map((o) => (
                    <div
                      key={o.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 12,
                        padding: 12,
                        borderRadius: 12,
                        backgroundColor: 'var(--bg-page)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800 }}>{o.eventTitle}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                          {o.orderCode} • {formatIDR(o.totalAmount)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <Countdown compact initialSeconds={15 * 60} />
                        <Link to={`/payment/${o.id}`} className="btn btn-primary btn-sm" style={{ minHeight: 44 }}>
                          Bayar Sekarang
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVE TICKETS */}
      {activeTab === 'tickets' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {tickets.length === 0 ? (
            <EmptyState
              title={UI_LABELS.emptyTicketsTitle}
              description={UI_LABELS.emptyTicketsDesc}
              ctaLabel="Beli Tiket Konser"
              ctaTo="/events"
            />
          ) : (
            tickets.map((t) => (
              <div
                key={t.id}
                className="concertix-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1.5rem',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderLeft: '4px solid var(--blue-700)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <StatusBadge
                      variant={t.status === 'VALID' ? 'active' : t.status === 'USED' ? 'used' : 'cancelled'}
                    />
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.8rem', color: 'var(--blue-700)' }}>
                      {t.ticketCode}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px 0' }}>{t.eventTitle}</h4>
                  <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}>
                    {t.categoryName} &bull; {t.seatOrZone} &bull; {t.eventDate}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ minHeight: 44 }}
                    onClick={() =>
                      setActiveQRTicket({
                        id: t.id,
                        ticketCode: t.ticketCode,
                        qrToken: t.ticketCode,
                        eventTitle: t.eventTitle,
                        eventDate: t.eventDate,
                        venueName: t.venueName,
                        categoryName: `${t.categoryName} (${t.seatOrZone})`,
                        holderName: t.holderName,
                        status: t.status === 'VALID' ? 'active' : t.status === 'USED' ? 'used' : 'cancelled',
                      })
                    }
                  >
                    <QrCode size={15} /> Tampilkan QR
                  </button>
                  <Link to={`/tickets/${t.id}`} className="btn btn-outline btn-sm" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>
                    Detail
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: ORDER HISTORY */}
      {activeTab === 'orders' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((o) => (
            <div
              key={o.id}
              className="concertix-card"
              style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--blue-700)' }}>{o.orderCode}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: 8 }}>
                    {new Date(o.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                  </span>
                </div>
                <span className={`badge ${o.paymentStatus === 'VERIFIED' ? 'badge-green' : 'badge-yellow'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {o.paymentStatus === 'VERIFIED' ? <><CheckCircle2 size={12} /> Lunas</> : 'Menunggu Pembayaran'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, borderTop: '1px solid var(--border-light)', paddingTop: 12 }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', fontWeight: 800 }}>{o.eventTitle}</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Metode: {o.paymentMethod} &bull; {o.items.map(it => `${it.categoryName} (${it.quantity})`).join(', ')}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--blue-700)' }}>
                    {formatIDR(o.totalAmount)}
                  </div>
                  <Link to={`/payment/${o.orderCode}`} className="btn btn-secondary btn-sm" style={{ marginTop: 4 }}>
                    Detail Invoice
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: EDIT PROFILE */}
      {activeTab === 'profile' && (
        <div className="concertix-card animate-fade-in" style={{ padding: '2rem', maxWidth: 650 }}>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 8 }}>Informasi Akun Profil</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 24 }}>
            Perbarui data diri Anda untuk kemudahan verifikasi e-ticket di pintu masuk konser.
          </p>

          {profileSaved && (
            <div style={{ background: 'var(--success-bg)', color: 'var(--success)', padding: '0.75rem 1rem', borderRadius: 10, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} /> Profil berhasil diperbarui!
            </div>
          )}

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="form-label">Nama Lengkap</label>
              <input
                type="text"
                className="form-control"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Alamat Email (Login)</label>
              <input
                type="email"
                disabled
                className="form-control"
                value={user?.email || 'user@tixy.com'}
                style={{ opacity: 0.7, cursor: 'not-allowed' }}
              />
            </div>

            <div>
              <label className="form-label">Nomor WhatsApp / HP</label>
              <input
                type="tel"
                className="form-control"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', marginTop: 8 }}>
              Simpan Perubahan
            </button>
          </form>
        </div>
      )}
      <QRModal ticket={activeQRTicket} onClose={() => setActiveQRTicket(null)} />
    </div>
  );
}

export default UserDashboard;
