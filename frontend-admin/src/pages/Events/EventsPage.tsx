import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, Calendar, ArrowRight } from 'lucide-react';

const CATEGORIES = ['Konser Musik', 'Festival', 'Theater & Drama', 'Seminar', 'Olahraga', 'Atraksi'];

const formatMoney = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const url = new URL('http://localhost:3000/api/events');
        url.searchParams.set('size', '20');
        if (search.trim()) url.searchParams.set('search', search.trim());
        if (selectedCategory !== 'all') url.searchParams.set('category', selectedCategory);

        const response = await fetch(url.toString());
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) setEvents(result.data);
      } catch (error) {
        console.error('error fetching events', error);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, [search, selectedCategory]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const byText = !search || event.title?.toLowerCase().includes(search.toLowerCase()) || event.location?.toLowerCase().includes(search.toLowerCase());
      const byCategory = selectedCategory === 'all' || event.category === selectedCategory || event.title?.toLowerCase().includes(selectedCategory.toLowerCase());
      return byText && byCategory;
    });
  }, [events, search, selectedCategory]);

  return (
    <div className="events-page" style={{ padding: '2rem 1.5rem', maxWidth: 1200, margin: '0 auto' }}>
      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(15,23,42,0.7)', borderRadius: 12, padding: '0.85rem 1rem', border: '1px solid rgba(255,255,255,0.08)' }}>
              <Search size={18} color="#FDB827" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari event, kota, atau kategori" style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', outline: 'none' }} />
            </label>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#cbd5e1' }}>
            <SlidersHorizontal size={18} color="#FDB827" />
            <span>Filter event</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
          <button className={`btn ${selectedCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setSelectedCategory('all')}>Semua</button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              className={`btn ${selectedCategory === category ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="glass-card">Memuat daftar event...</div>
      ) : filteredEvents.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <h3>Event tidak ditemukan</h3>
          <p style={{ color: '#cbd5e1', marginTop: 8 }}>Coba kata kunci lain atau ubah filter kategori.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '1.25rem' }}>
          {filteredEvents.map((event) => {
            const firstTicket = event.ticketCategories?.[0];
            const eventDate = new Date(event.event_date || Date.now());
            return (
              <Link key={event.id} to={`/events/${event.id}`} className="event-card-premium" style={{ display: 'block' }}>
                <div className="event-img-wrapper" style={{ backgroundImage: `url(${event.image || 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=800&auto=format&fit=crop'})` }}>
                  <div className="event-img-overlay"></div>
                  <div className="event-date-badge">
                    <span className="day">{eventDate.toLocaleDateString('id-ID', { day: 'numeric' })}</span>
                    <span className="month">{eventDate.toLocaleDateString('id-ID', { month: 'short' })}</span>
                  </div>
                </div>
                <div className="event-details">
                  <div className="event-meta">
                    <span className="meta-item"><MapPin size={14} /> {event.location || 'Jakarta'}</span>
                    <span className="meta-item"><Calendar size={14} /> {eventDate.toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                  </div>
                  <h4>{event.title}</h4>
                  <div className="event-footer">
                    <div className="price-box">
                      <span className="price-label">Mulai dari</span>
                      <p className="event-price">{formatMoney(Number(firstTicket?.price || 0))}</p>
                    </div>
                    <div className="buy-icon-btn"><ArrowRight size={20} /></div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
