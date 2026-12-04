import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Ticket,
  ShieldCheck,
  QrCode,
  ArrowRight,
  Calendar,
  MapPin,
  UserPlus,
  LogIn,
  Search,
  Mic2,
  CheckCircle2,
  Mail,
  Phone,
  Clock,
  Send,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  concertApi,
  formatDateID,
  formatIDR,
  type ArtistRecord,
  type EventRecord,
} from '../../services/concertApi';
import { FAQAccordion } from '../../components/shared/FAQAccordion';
import './LandingPage.css';

const FILTER_CATEGORIES = [
  'Semua',
  'Concert',
  'Music Festival',
  'Pop Music',
  'Rock',
  'Jazz',
  'EDM',
  'K-Pop',
  'Indie',
];

const getDayMonth = (dateStr: string) => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) {
    return { day: '--', month: '---' };
  }
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase();
  return { day, month };
};

export function LandingPage() {
  const { user, redirectUserByRole } = useAuth();
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [artists, setArtists] = useState<ArtistRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    Promise.all([
      concertApi.getEvents().catch(() => []),
      concertApi.getArtists().catch(() => []),
    ])
      .then(([evList, artList]) => {
        setEvents(evList);
        setArtists(artList);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        (ev.city || '').toLowerCase().includes(q) ||
        (ev.artist?.name || '').toLowerCase().includes(q);
      const matchCategory =
        selectedCategory === 'Semua' ||
        (ev.category || '').toLowerCase() === selectedCategory.toLowerCase() ||
        (ev.genre || '').toLowerCase().includes(selectedCategory.toLowerCase());
      return matchSearch && matchCategory;
    });
  }, [events, searchQuery, selectedCategory]);

  const getEventTargetLink = (eventId: number) => {
    if (user) return `/events/${eventId}`;
    return `/login?redirect=${encodeURIComponent(`/events/${eventId}`)}`;
  };

  const handleDockSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById('event');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
    setTimeout(() => setContactSent(false), 5000);
  };

  const featuredEvent = selectedCategory === 'Semua' && !searchQuery.trim() ? filteredEvents[0] : null;
  const gridEvents = featuredEvent ? filteredEvents.slice(1) : filteredEvents;

  return (
    <div className="lp-page">
      <section id="beranda" className="lp-hero-section">
        <div className="lp-hero-bg-mesh" />
        <div className="lp-hero-inner">
          <div className="lp-hero-pill">
            <Sparkles size={14} /> PLATFORM TICKETING KONSER RESMI INDONESIA
          </div>

          <h1 className="lp-hero-title">
            Pesan Tiket Konser & Festival dengan{' '}
            <span className="lp-hero-highlight">Mudah, Aman, dan Instan</span>
          </h1>

          <p className="lp-hero-subtitle">
            Temukan jadwal konser dan artist favorit langsung dari database resmi. Daftar akun pembeli, pilih kategori tiket sesuai kebutuhan, dan terima E-Ticket QR dalam hitungan detik.
          </p>

          <div className="lp-hero-cta-row">
            {user ? (
              <Link to={redirectUserByRole(user)} className="lp-btn-coral">
                Buka {user.role === 'USER' ? 'Halaman Home' : 'Dashboard Admin'} <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="lp-btn-coral">
                  <UserPlus size={18} /> Daftar Akun Pembeli
                </Link>
                <Link to="/login" className="lp-btn-outline-light">
                  <LogIn size={18} /> Masuk ke Akun
                </Link>
              </>
            )}
          </div>

          <div className="lp-hero-metrics">
            <div className="lp-metric-cell">
              <span className="lp-metric-val">{events.length}</span>
              <span className="lp-metric-lbl">Event Aktif</span>
            </div>
            <div className="lp-metric-cell">
              <span className="lp-metric-val">{artists.length}</span>
              <span className="lp-metric-lbl">Artist Terdaftar</span>
            </div>
            <div className="lp-metric-cell">
              <span className="lp-metric-val">100%</span>
              <span className="lp-metric-lbl">E-Ticket QR Resmi</span>
            </div>
          </div>
        </div>
      </section>

      <div className="lp-dock-wrap">
        <form className="lp-search-dock" onSubmit={handleDockSearch}>
          <div className="lp-dock-field">
            <Search size={18} color="#152c8c" />
            <input
              type="text"
              placeholder="Cari nama konser, artist, atau kota..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="lp-dock-field">
            <Layers size={18} color="#152c8c" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {FILTER_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Semua' ? 'Semua Kategori' : cat}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="lp-btn-coral" style={{ padding: '0.78rem 1.45rem' }}>
            Temukan Event
          </button>
        </form>
      </div>

      <section id="event" className="lp-container">
        <div className="lp-section-header">
          <div>
            <div className="lp-eyebrow">KATALOG RESMI</div>
            <h2 className="lp-title">Event & Artist Pilihan</h2>
            <p className="lp-sub">
              Data event dan artist di bawah tampil langsung dari database yang dikelola Admin.
            </p>
          </div>
          {user && (
            <Link to="/home" className="lp-btn-navy">
              Buka Halaman Home <ArrowRight size={15} />
            </Link>
          )}
        </div>

        <div className="lp-pills-row">
          {FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`lp-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="lp-bento-card" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            Memuat event dari database...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="lp-bento-card" style={{ textAlign: 'center', padding: '3.25rem 1.5rem' }}>
            <Ticket size={42} color="#152c8c" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 8px', fontWeight: 800 }}>Belum Ada Event Tersedia</h3>
            <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '0.94rem' }}>
              {events.length > 0
                ? 'Tidak ada event yang sesuai dengan filter pencarian Anda.'
                : 'Event konser yang dibuat oleh Admin akan langsung tampil di sini.'}
            </p>
            {!user && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/register" className="lp-btn-coral" style={{ padding: '0.72rem 1.35rem' }}>
                  Daftar Akun Pembeli
                </Link>
                <Link to="/login" className="lp-btn-navy" style={{ padding: '0.72rem 1.35rem' }}>
                  Masuk
                </Link>
              </div>
            )}
          </div>
        ) : (
          <>
            {featuredEvent && (
              <div className="lp-featured-banner">
                <div className="lp-featured-img-box">
                  <img
                    src={
                      featuredEvent.image ||
                      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop'
                    }
                    alt={featuredEvent.title}
                  />
                  <span className={`lp-status-pill ${featuredEvent.sale_status === 'OPEN' ? 'open' : 'closed'}`}>
                    {featuredEvent.sale_status === 'OPEN' ? 'Penjualan Dibuka' : 'Ditutup'}
                  </span>
                </div>
                <div className="lp-featured-content">
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ea580c', textTransform: 'uppercase', marginBottom: 6 }}>
                      SPOTLIGHT EVENT &bull; {featuredEvent.category || 'Concert'}
                    </div>
                    <h3 style={{ margin: '0 0 10px', fontSize: '1.55rem', fontWeight: 900, color: '#0f172a' }}>
                      {featuredEvent.title}
                    </h3>
                    <p style={{ margin: '0 0 14px', fontSize: '0.92rem', color: '#64748b', lineHeight: 1.6 }}>
                      {featuredEvent.description || 'Konser resmi yang siap menghadirkan pengalaman musik terbaik.'}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem', color: '#334155' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Mic2 size={15} color="#152c8c" /> <strong>{featuredEvent.artist?.name}</strong>
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Calendar size={15} color="#152c8c" /> {formatDateID(featuredEvent.event_date)}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <MapPin size={15} color="#ea580c" /> {featuredEvent.location}
                        {featuredEvent.city ? `, ${featuredEvent.city}` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="lp-card-footer">
                    <div>
                      <span style={{ display: 'block', fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>Mulai dari</span>
                      <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#152c8c' }}>
                        {featuredEvent.min_price > 0 ? formatIDR(featuredEvent.min_price) : 'Segera Hadir'}
                      </span>
                    </div>
                    <Link to={getEventTargetLink(featuredEvent.id)} className="lp-btn-coral" style={{ padding: '0.72rem 1.3rem' }}>
                      {user ? 'Pilih Kategori Tiket' : 'Login & Pesan Tiket'} <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {gridEvents.length > 0 && (
              <div className="lp-events-grid">
                {gridEvents.map((ev) => {
                  const dm = getDayMonth(ev.event_date);
                  const totalAvailable = ev.ticketCategories.reduce((sum, c) => sum + Number(c.available || 0), 0);
                  const isOpen = ev.sale_status === 'OPEN' && totalAvailable > 0;
                  return (
                    <div key={ev.id} className="lp-event-card">
                      <div className="lp-card-media">
                        <img
                          src={
                            ev.image ||
                            'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=900&auto=format&fit=crop'
                          }
                          alt={ev.title}
                        />
                        <div className="lp-date-chip">
                          <span className="d">{dm.day}</span>
                          <span className="m">{dm.month}</span>
                        </div>
                        <span className={`lp-status-pill ${isOpen ? 'open' : 'closed'}`}>
                          {ev.sale_status === 'CLOSED'
                            ? 'Ditutup'
                            : totalAvailable > 0
                              ? `${totalAvailable} Tiket`
                              : 'Habis'}
                        </span>
                      </div>

                      <div className="lp-card-body">
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#152c8c', marginBottom: 6 }}>
                          {ev.category || 'Concert'} &bull; {ev.artist?.name}
                        </div>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 10px', color: '#0f172a' }}>
                          {ev.title}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', color: '#64748b', marginBottom: 14 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Calendar size={14} color="#152c8c" /> {formatDateID(ev.event_date)}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MapPin size={14} color="#ea580c" /> {ev.location}
                            {ev.city ? `, ${ev.city}` : ''}
                          </span>
                        </div>

                        <div className="lp-card-footer">
                          <div>
                            <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Mulai dari</span>
                            <span style={{ fontSize: '1.05rem', fontWeight: 900, color: '#152c8c' }}>
                              {ev.min_price > 0 ? formatIDR(ev.min_price) : 'Segera Hadir'}
                            </span>
                          </div>
                          <Link to={getEventTargetLink(ev.id)} className="lp-btn-navy">
                            {user ? 'Beli Tiket' : 'Masuk & Beli'} <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {artists.length > 0 && (
          <div className="lp-artists-strip">
            {artists.slice(0, 8).map((artist) => (
              <Link
                key={artist.id}
                to={user ? `/events?artistId=${artist.id}` : `/login?redirect=${encodeURIComponent('/home')}`}
                className="lp-artist-pill-card"
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #152c8c, #3b82f6)',
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  {artist.image ? (
                    <img src={artist.image} alt={artist.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Mic2 size={20} />
                  )}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}>{artist.name}</div>
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                    {artist.genre || 'Musik'} &bull; {artist.event_count ?? 0} Event
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section id="tentang" className="lp-container">
        <div className="lp-about-grid">
          <div>
            <div className="lp-eyebrow">TENTANG KAMI</div>
            <h2 className="lp-title">Platform Ticketing Konser Terhubung Langsung ke Database</h2>
            <p className="lp-sub" style={{ lineHeight: 1.7, marginBottom: 18 }}>
              Concertix menghubungkan penyelenggara acara dan pembeli tiket dalam satu sistem terpadu. Setiap artist, event, kategori tiket, hingga transaksi pemesanan tersinkronisasi secara real-time tanpa data palsu atau perantara calo.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem', color: '#334155', marginBottom: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={17} color="#10b981" /> Transparansi harga & kuota kategori tiket
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={17} color="#10b981" /> Pengelolaan event & artist langsung oleh Admin resmi
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={17} color="#10b981" /> E-Ticket digital lengkap dengan QR Code unik per tiket
              </div>
            </div>
            {!user && (
              <Link to="/register" className="lp-btn-navy" style={{ padding: '0.78rem 1.35rem' }}>
                Mulai Buat Akun <ArrowRight size={15} />
              </Link>
            )}
          </div>

          <div className="lp-bento-grid">
            <div className="lp-bento-card">
              <div className="lp-bento-icon">
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>100% Tiket Resmi</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b', lineHeight: 1.55 }}>
                Seluruh tiket diterbitkan resmi dari sistem penyelenggara.
              </p>
            </div>
            <div className="lp-bento-card">
              <div className="lp-bento-icon">
                <Ticket size={22} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>Stok Anti-Bentrok</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b', lineHeight: 1.55 }}>
                Kuota tiket dikunci otomatis saat transaksi berjalan.
              </p>
            </div>
            <div className="lp-bento-card">
              <div className="lp-bento-icon">
                <QrCode size={22} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>QR Code Unik</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b', lineHeight: 1.55 }}>
                Setiap lembar tiket memiliki kode unik dan QR masuk tersendiri.
              </p>
            </div>
            <div className="lp-bento-card">
              <div className="lp-bento-icon">
                <Mic2 size={22} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>Lineup Terupdate</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b', lineHeight: 1.55 }}>
                Daftar artist dan jadwal konser selalu sinkron dengan database.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="cara-pesan" className="lp-container">
        <div className="lp-timeline-wrap">
          <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', color: '#ffd5c5', textTransform: 'uppercase', marginBottom: 6 }}>
            PANDUAN PEMBELI
          </div>
          <h2 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, color: '#ffffff' }}>
            4 Langkah Mudah Membeli Tiket
          </h2>

          <div className="lp-timeline-grid">
            <div className="lp-timeline-step">
              <span className="lp-step-badge">LANGKAH 01</span>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                Daftar Akun
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: '#dbeafe', lineHeight: 1.55 }}>
                Klik tombol Daftar dan lengkapi nama, email, serta password akun pembeli.
              </p>
            </div>
            <div className="lp-timeline-step">
              <span className="lp-step-badge">LANGKAH 02</span>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                Login ke Home
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: '#dbeafe', lineHeight: 1.55 }}>
                Masuk dengan akun Anda untuk melihat daftar artist dan konser di halaman Home.
              </p>
            </div>
            <div className="lp-timeline-step">
              <span className="lp-step-badge">LANGKAH 03</span>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                Pilih Kategori Tiket
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: '#dbeafe', lineHeight: 1.55 }}>
                Buka event pilihan Anda, tentukan kategori tiket dan jumlah yang diinginkan.
              </p>
            </div>
            <div className="lp-timeline-step">
              <span className="lp-step-badge">LANGKAH 04</span>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                Bayar & Terima QR
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: '#dbeafe', lineHeight: 1.55 }}>
                Konfirmasi pembayaran dan E-Ticket QR langsung tersimpan di menu Tiket Saya.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div id="faq">
        <FAQAccordion />
      </div>

      <section id="kontak" className="lp-container" style={{ paddingBottom: '4.5rem' }}>
        <div className="lp-section-header">
          <div>
            <div className="lp-eyebrow">HUBUNGI KAMI</div>
            <h2 className="lp-title">Kontak & Layanan Bantuan</h2>
            <p className="lp-sub">Ada pertanyaan mengenai pemesanan tiket atau kerjasama event? Hubungi tim kami.</p>
          </div>
        </div>

        <div className="lp-contact-grid">
          <div className="lp-contact-info-card">
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: '1.35rem', fontWeight: 900, color: '#ffffff' }}>
                Informasi Kontak Resmi
              </h3>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                Tim Customer Care Concertix siap membantu kendala akun, pembayaran, maupun verifikasi e-ticket Anda.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Mail size={18} color="#fdb827" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Email Support</div>
                  <div style={{ fontWeight: 700 }}>support@concertix.co.id</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Phone size={18} color="#fdb827" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Telepon / WhatsApp</div>
                  <div style={{ fontWeight: 700 }}>+62 21 8062 9000</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <MapPin size={18} color="#fdb827" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Kantor Operasional</div>
                  <div style={{ fontWeight: 700 }}>Jakarta Selatan, Indonesia</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Clock size={18} color="#fdb827" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Jam Operasional</div>
                  <div style={{ fontWeight: 700 }}>Setiap Hari, 08.00 - 22.00 WIB</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lp-contact-form-card">
            <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
              Kirim Pesan Cepat
            </h3>

            {contactSent && (
              <div style={{ padding: '0.85rem 1rem', borderRadius: 12, background: '#dcfce7', color: '#15803d', fontWeight: 700, fontSize: '0.88rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={17} /> Pesan Anda berhasil dikirim. Tim kami akan segera merespons.
              </div>
            )}

            <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="Masukkan nama Anda"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  required
                  className="form-control"
                  placeholder="nama@email.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Pesan</label>
                <textarea
                  rows={4}
                  required
                  className="form-control"
                  placeholder="Tulis pertanyaan atau pesan Anda..."
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                />
              </div>

              <button type="submit" className="lp-btn-coral" style={{ width: 'fit-content' }}>
                <Send size={16} /> Kirim Pesan
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
