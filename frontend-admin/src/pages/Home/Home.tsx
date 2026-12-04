import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  MapPin,
  Mic2,
  Ticket,
  ArrowRight,
  Sparkles,
  Music,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  concertApi,
  formatDateID,
  formatIDR,
  type ArtistRecord,
  type EventRecord,
} from '../../services/concertApi';
import './Home.css';

export function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [artists, setArtists] = useState<ArtistRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [selectedArtistId, setSelectedArtistId] = useState<number | 'ALL'>('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [artistsData, eventsData] = await Promise.all([
          concertApi.getArtists(),
          concertApi.getEvents(),
        ]);
        setArtists(artistsData);
        setEvents(eventsData);
      } catch (err) {
        console.error('Gagal memuat data home:', err);
      } finally {
        setLoading(false);
      }
    };
    void loadHomeData();
  }, []);

  const filteredEvents = events.filter((ev) => {
    const matchArtist = selectedArtistId === 'ALL' || ev.artist_id === selectedArtistId;
    const q = searchKeyword.trim().toLowerCase();
    const matchSearch =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q) ||
      (ev.city || '').toLowerCase().includes(q) ||
      (ev.artist?.name || '').toLowerCase().includes(q);
    return matchArtist && matchSearch;
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchKeyword.trim())}`);
    }
  };

  return (
    <div className="concertix-home-page">
      <section
        style={{
          background: 'linear-gradient(135deg, #0a192f 0%, #1e3a8a 70%, #2563eb 100%)',
          color: '#ffffff',
          padding: '3.5rem 1.25rem 4rem',
        }}
      >
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          <span className="hero-pill-badge yellow" style={{ marginBottom: 14 }}>
            <Sparkles size={14} /> SELAMAT DATANG, {user?.name?.toUpperCase() || 'PEMBELI'}
          </span>

          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, margin: '0 0 10px', color: '#ffffff' }}>
            Temukan Artist & Konser Favoritmu
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: 640, margin: '0 0 24px', fontSize: '1rem' }}>
            Semua artist dan jadwal konser di bawah ini langsung berasal dari database resmi yang dikelola oleh Admin.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              maxWidth: 680,
              background: '#ffffff',
              padding: 8,
              borderRadius: 14,
              boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 10, minHeight: 40 }}>
              <Search size={18} color="#2563eb" />
              <input
                type="text"
                placeholder="Cari judul konser, nama artist, atau kota..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem', color: '#0f172a' }}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Cari Konser
            </button>
          </form>
        </div>
      </section>

      <section className="section-container" style={{ paddingTop: '3rem', paddingBottom: '1.5rem' }}>
        <div className="section-header">
          <div>
            <div className="section-pill-tag">
              <Mic2 size={14} /> ARTIST LINEUP
            </div>
            <h2 className="section-title">Daftar Artist Resmi</h2>
            <p className="section-subtitle">Klik artist untuk memfilter konser yang sedang berlangsung.</p>
          </div>
          {selectedArtistId !== 'ALL' && (
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedArtistId('ALL')}>
              Tampilkan Semua Artist
            </button>
          )}
        </div>

        {loading ? (
          <div className="concertix-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Memuat daftar artist dari database...
          </div>
        ) : artists.length === 0 ? (
          <div className="concertix-card" style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--bg-card)' }}>
            <Mic2 size={36} color="var(--blue-500)" style={{ margin: '0 auto 10px' }} />
            <h3 style={{ margin: '0 0 6px' }}>Belum Ada Artist Terdaftar</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              Artist yang ditambahkan oleh Admin akan muncul di sini.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14 }}>
            {artists.map((artist) => {
              const isSelected = selectedArtistId === artist.id;
              return (
                <button
                  key={artist.id}
                  type="button"
                  onClick={() => setSelectedArtistId(isSelected ? 'ALL' : artist.id)}
                  className="concertix-card"
                  style={{
                    textAlign: 'left',
                    padding: 0,
                    overflow: 'hidden',
                    background: isSelected ? 'var(--blue-50)' : 'var(--bg-card)',
                    border: isSelected ? '2px solid var(--blue-700)' : '1px solid var(--border-light)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ height: 150, flexShrink: 0, overflow: 'hidden', background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    {artist.image ? (
                      <img src={artist.image} alt={artist.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    ) : (
                      <Mic2 size={38} color="#93c5fd" />
                    )}
                    {artist.genre && (
                      <span className="badge badge-yellow" style={{ position: 'absolute', bottom: 8, left: 8 }}>
                        {artist.genre}
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '0.9rem 1rem' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-main)' }}>{artist.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      {artist.event_count ?? 0} Event tersedia
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="section-container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
        <div className="section-header">
          <div>
            <div className="section-pill-tag gold">
              <Music size={14} /> JADWAL KONSER
            </div>
            <h2 className="section-title">
              {selectedArtistId === 'ALL'
                ? 'Semua Event Konser'
                : `Event oleh ${artists.find((a) => a.id === selectedArtistId)?.name || 'Artist'}`}
            </h2>
            <p className="section-subtitle">Klik event untuk memilih kategori tiket dan melakukan pemesanan.</p>
          </div>
          <Link to="/events" className="section-view-all-link">
            Lihat Semua Event &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="concertix-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Memuat daftar event dari database...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="concertix-card" style={{ padding: '3rem 2rem', textAlign: 'center', background: 'var(--bg-card)' }}>
            <Calendar size={42} color="var(--blue-500)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px' }}>Belum Ada Event Tersedia</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              {selectedArtistId !== 'ALL'
                ? 'Artist ini belum memiliki jadwal konser. Coba pilih artist lain.'
                : 'Event yang ditambahkan oleh Admin akan langsung tampil di sini.'}
            </p>
          </div>
        ) : (
          <div className="concertix-event-cards-grid">
            {filteredEvents.map((ev) => {
              const totalAvailable = ev.ticketCategories.reduce((sum, c) => sum + Number(c.available || 0), 0);
              const isOpen = ev.sale_status === 'OPEN' && totalAvailable > 0;
              return (
                <div key={ev.id} className="concertix-event-card">
                  <Link to={`/events/${ev.id}`} className="card-poster-wrapper">
                    <img
                      src={ev.image || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=900&auto=format&fit=crop'}
                      alt={ev.title}
                      className="card-poster-img"
                    />
                    <div className="poster-overlay-gradient" />
                    <div className="poster-badges">
                      <span className={`badge ${isOpen ? 'badge-green' : 'badge-red'}`}>
                        {ev.sale_status === 'CLOSED'
                          ? 'Penjualan Ditutup'
                          : ev.ticketCategories.length === 0
                            ? 'Tiket Belum Tersedia'
                            : totalAvailable > 0
                              ? `${totalAvailable} Tiket Tersisa`
                              : 'Sold Out'}
                      </span>
                    </div>
                  </Link>

                  <div className="card-details-body">
                    <div className="card-category-strip">
                      <span className="cat-name">{ev.category || 'Concert'}</span>
                      <span className="dot">&bull;</span>
                      <span className="genre-name">{ev.artist?.name}</span>
                    </div>

                    <h3 className="card-event-title">
                      <Link to={`/events/${ev.id}`}>{ev.title}</Link>
                    </h3>

                    <div className="card-artist-lineup">
                      <Calendar size={14} className="text-blue" />
                      <span>{formatDateID(ev.event_date)}</span>
                    </div>

                    <div className="card-location-row">
                      <MapPin size={14} className="text-muted" />
                      <span className="location-name">
                        {ev.location}
                        {ev.city ? `, ${ev.city}` : ''}
                      </span>
                    </div>

                    <div className="card-divider" />

                    <div className="card-footer-pricing">
                      <div className="price-stack">
                        <span className="price-label">Mulai dari</span>
                        <span className="price-value">
                          {ev.min_price > 0 ? formatIDR(ev.min_price) : 'Belum diatur'}
                        </span>
                      </div>

                      <Link
                        to={`/events/${ev.id}`}
                        className="btn btn-primary btn-sm card-action-btn"
                        style={{ minHeight: 42, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <Ticket size={15} /> Pilih Tiket <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
