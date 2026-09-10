import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const SAMPLE_FAVORITES = [
  { id: 1, title: 'AMMARUL VS JEKA', location: 'Jakarta', image: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=800&auto=format&fit=crop', price: 500000 },
  { id: 2, title: 'Coldplay Experience', location: 'Bandung', image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=800&auto=format&fit=crop', price: 650000 },
  { id: 3, title: 'Lara Fest 2026', location: 'Surabaya', image: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=800&auto=format&fit=crop', price: 350000 },
];

const formatMoney = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tixy_favorites');
    if (saved) {
      try { setFavorites(JSON.parse(saved)); } catch { setFavorites(SAMPLE_FAVORITES); }
    } else {
      setFavorites(SAMPLE_FAVORITES);
      localStorage.setItem('tixy_favorites', JSON.stringify(SAMPLE_FAVORITES));
    }
  }, []);

  const removeFavorite = (id: number) => {
    const next = favorites.filter((item) => item.id !== id);
    setFavorites(next);
    localStorage.setItem('tixy_favorites', JSON.stringify(next));
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h2 style={{ marginBottom: 24 }}>Event Disimpan</h2>

      {favorites.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <h3>Belum ada event favorit</h3>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: 12 }}>Jelajahi Event</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.2rem' }}>
          {favorites.map((event) => (
            <div key={event.id} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
              <img src={event.image} alt={event.title} style={{ width: '100%', height: 180, objectFit: 'cover' }} />
              <div style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <h4>{event.title}</h4>
                  <button className="btn btn-danger" onClick={() => removeFavorite(event.id)}>Hapus</button>
                </div>
                <div style={{ color: '#cbd5e1', marginTop: 8 }}>{event.location}</div>
                <div style={{ marginTop: 12, fontWeight: 700, color: '#FDB827' }}>{formatMoney(event.price)}</div>
                <Link className="btn btn-primary" to={`/events/${event.id}`} style={{ width: '100%', marginTop: 14 }}>Lihat Detail</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
