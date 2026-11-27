import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, ArrowRight, Music, Flame, Star } from 'lucide-react';
import { INITIAL_EVENTS, EVENT_CATEGORIES, CITIES, formatIDR } from '../../services/eventData';

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || 'Semua Kota');
  const [sortBy, setSortBy] = useState<'popular' | 'date' | 'price_asc' | 'price_desc'>('popular');

  // Keep query params in sync
  useEffect(() => {
    const q = searchParams.get('search');
    const cat = searchParams.get('category');
    const city = searchParams.get('city');
    if (q !== null) setSearch(q);
    if (cat !== null) setSelectedCategory(cat);
    if (city !== null) setSelectedCity(city);
  }, [searchParams]);

  const filteredEvents = useMemo(() => {
    return INITIAL_EVENTS.filter((event) => {
      const matchSearch =
        !search.trim() ||
        event.title.toLowerCase().includes(search.toLowerCase()) ||
        event.location.toLowerCase().includes(search.toLowerCase()) ||
        event.artists.some((a) => a.name.toLowerCase().includes(search.toLowerCase()));

      const matchCat =
        selectedCategory === 'all' ||
        event.category.toLowerCase() === selectedCategory.toLowerCase() ||
        event.genre.toLowerCase().includes(selectedCategory.toLowerCase());

      const matchCity =
        selectedCity === 'Semua Kota' ||
        event.city.toLowerCase() === selectedCity.toLowerCase() ||
        event.location.toLowerCase().includes(selectedCity.toLowerCase());

      return matchSearch && matchCat && matchCity;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.priceStart - b.priceStart;
      if (sortBy === 'price_desc') return b.priceStart - a.priceStart;
      if (sortBy === 'date') return new Date(a.date).getTime() - new Date(b.date).getTime();
      return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
    });
  }, [search, selectedCategory, selectedCity, sortBy]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedCity('Semua Kota');
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
      {/* Page Title */}
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-yellow" style={{ marginBottom: 6 }}>
          JELAJAHI KONSER
        </span>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
          Explore Semua Konser & Festival Musik
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1rem' }}>
          Temukan tiket konser resmi di seluruh kota di Indonesia dengan jaminan 100% aman dan anti-calo.
        </p>
      </div>

      {/* Filter Card */}
      <div className="concertix-card" style={{ padding: '1.5rem', marginBottom: '2.5rem', background: 'var(--bg-card)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr auto', gap: '1rem', alignItems: 'center' }}>
          {/* Search text */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card-muted)', borderRadius: 12, padding: '0.65rem 1rem', border: '1px solid var(--border-light)' }}>
            <Search size={18} color="var(--blue-700)" />
            <input
              type="text"
              placeholder="Cari konser, festival, artis..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem', color: 'var(--text-main)' }}
            />
          </div>

          {/* City selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card-muted)', borderRadius: 12, padding: '0.65rem 1rem', border: '1px solid var(--border-light)' }}>
            <MapPin size={18} color="var(--blue-700)" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Sort selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card-muted)', borderRadius: 12, padding: '0.65rem 1rem', border: '1px solid var(--border-light)' }}>
            <SlidersHorizontal size={18} color="var(--blue-700)" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}
            >
              <option value="popular">Paling Populer</option>
              <option value="date">Tanggal Terdekat</option>
              <option value="price_asc">Harga: Terendah</option>
              <option value="price_desc">Harga: Tertinggi</option>
            </select>
          </div>

          {/* Reset btn */}
          <button className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
            Reset Filter
          </button>
        </div>

        {/* Category Pill Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', overflowX: 'auto', paddingBottom: 4 }}>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`tab-btn ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Events Results Count */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
          Menampilkan <span style={{ color: 'var(--blue-700)' }}>{filteredEvents.length}</span> Konser & Festival
        </h3>
      </div>

      {/* Cards Grid */}
      {filteredEvents.length === 0 ? (
        <div className="concertix-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <Music size={48} color="var(--blue-400)" style={{ margin: '0 auto 1rem' }} />
          <h3>Tidak Ada Konser yang Sesuai</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Coba kata kunci pencarian lain atau pilih kategori "Semua Kategori".
          </p>
          <button className="btn btn-primary" onClick={handleResetFilters}>
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="concertix-event-cards-grid">
          {filteredEvents.map((event) => (
            <div key={event.id} className="concertix-event-card">
              <Link to={`/events/${event.id}`} className="card-poster-wrapper">
                <img src={event.posterImage} alt={event.title} className="card-poster-img" />
                <div className="poster-overlay-gradient"></div>

                <div className="poster-badges">
                  {event.isFeatured && (
                    <span className="badge badge-yellow">
                      <Star size={11} /> Featured
                    </span>
                  )}
                  {event.isSellingFast && (
                    <span className="badge badge-red">
                      <Flame size={11} /> Menipis
                    </span>
                  )}
                  <span className="badge badge-blue">{event.category}</span>
                </div>

                <div className="poster-date-chip">
                  <span className="chip-day">{event.dayMonth.day}</span>
                  <span className="chip-month">{event.dayMonth.month}</span>
                </div>
              </Link>

              <div className="card-details-body">
                <h3 className="card-event-title">
                  <Link to={`/events/${event.id}`} title={event.title}>
                    {event.title}
                  </Link>
                </h3>

                <div className="card-artist-lineup">
                  <Music size={14} className="text-blue" />
                  <span>{event.artists.map((a) => a.name).join(', ')}</span>
                </div>

                <div className="card-location-row">
                  <MapPin size={14} className="text-muted" />
                  <span className="location-name">{event.venueName || event.location}</span>
                </div>

                <div className="card-divider"></div>

                <div className="card-footer-pricing">
                  <div className="price-stack">
                    <span className="price-label">Mulai dari</span>
                    <span className="price-value">{formatIDR(event.priceStart)}</span>
                  </div>

                  <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm card-action-btn">
                    Beli Tiket <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EventsPage;
