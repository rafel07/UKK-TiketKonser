import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, ArrowRight, Music, Calendar, Ticket } from 'lucide-react';
import {
  concertApi,
  formatDateID,
  formatIDR,
  type ArtistRecord,
  type EventRecord,
} from '../../services/concertApi';

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [artists, setArtists] = useState<ArtistRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedArtistId, setSelectedArtistId] = useState(searchParams.get('artistId') || 'all');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState<'newest' | 'date' | 'price_asc' | 'price_desc'>('newest');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [evList, artList] = await Promise.all([
          concertApi.getEvents(),
          concertApi.getArtists(),
        ]);
        setEvents(evList);
        setArtists(artList);
      } catch (err) {
        console.error('Failed to load events:', err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => {
      if (e.category) set.add(e.category);
    });
    return ['all', ...Array.from(set)];
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events
      .filter((event) => {
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          event.title.toLowerCase().includes(q) ||
          event.location.toLowerCase().includes(q) ||
          (event.city || '').toLowerCase().includes(q) ||
          (event.artist?.name || '').toLowerCase().includes(q);

        const matchArtist =
          selectedArtistId === 'all' || String(event.artist_id) === selectedArtistId;

        const matchCat =
          selectedCategory === 'all' ||
          (event.category || '').toLowerCase() === selectedCategory.toLowerCase();

        return matchSearch && matchArtist && matchCat;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.min_price - b.min_price;
        if (sortBy === 'price_desc') return b.min_price - a.min_price;
        if (sortBy === 'date') return new Date(a.event_date).getTime() - new Date(b.event_date).getTime();
        return b.id - a.id;
      });
  }, [events, search, selectedArtistId, selectedCategory, sortBy]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedArtistId('all');
    setSelectedCategory('all');
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-yellow" style={{ marginBottom: 6 }}>
          KATALOG KONSER RESMI
        </span>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Semua Event & Konser
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1rem' }}>
          Pilih event konser yang tersedia di database dan pesan kategori tiket favorit Anda.
        </p>
      </div>

      <div className="concertix-card" style={{ padding: '1.35rem', marginBottom: '2rem', background: 'var(--bg-card)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card-muted)', borderRadius: 12, padding: '0.65rem 1rem', border: '1px solid var(--border-light)' }}>
            <Search size={18} color="var(--blue-700)" />
            <input
              type="text"
              placeholder="Cari konser, artist, lokasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem', color: 'var(--text-main)' }}
            />
          </div>

          <select
            className="form-control"
            value={selectedArtistId}
            onChange={(e) => setSelectedArtistId(e.target.value)}
          >
            <option value="all">Semua Artist</option>
            {artists.map((a) => (
              <option key={a.id} value={String(a.id)}>{a.name}</option>
            ))}
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card-muted)', borderRadius: 12, padding: '0.65rem 1rem', border: '1px solid var(--border-light)' }}>
            <SlidersHorizontal size={18} color="var(--blue-700)" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}
            >
              <option value="newest">Terbaru</option>
              <option value="date">Tanggal Terdekat</option>
              <option value="price_asc">Harga: Terendah</option>
              <option value="price_desc">Harga: Tertinggi</option>
            </select>
          </div>

          <button className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
            Reset Filter
          </button>
        </div>

        {availableCategories.length > 1 && (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', overflowX: 'auto', paddingBottom: 4 }}>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'all' ? 'Semua Kategori' : cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="concertix-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Memuat daftar konser...
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="concertix-card" style={{ padding: '4rem 2rem', textAlign: 'center', background: 'var(--bg-card)' }}>
          <Music size={48} color="var(--blue-400)" style={{ margin: '0 auto 1rem' }} />
          <h3>Belum Ada Event yang Tersedia</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Event yang ditambahkan oleh Admin akan langsung tampil di halaman ini.
          </p>
          <button className="btn btn-primary" onClick={handleResetFilters}>
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="concertix-event-cards-grid">
          {filteredEvents.map((ev) => {
            const totalAvailable = ev.ticketCategories.reduce((sum, c) => sum + Number(c.available || 0), 0);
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
                    <span className={`badge ${ev.sale_status === 'OPEN' && totalAvailable > 0 ? 'badge-green' : 'badge-red'}`}>
                      {ev.sale_status === 'CLOSED'
                        ? 'Ditutup'
                        : totalAvailable > 0
                          ? `${totalAvailable} Tiket Tersedia`
                          : 'Habis / Belum Ada Kategori'}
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
    </div>
  );
}

export default EventsPage;
