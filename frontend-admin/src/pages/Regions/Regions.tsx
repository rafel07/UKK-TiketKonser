import { MapPin, Search, X, Music, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Regions.css';
import { EVENT_CATEGORIES, CITIES } from '../../services/eventData';

export function Regions() {
  const [search, setSearch] = useState('');

  const filteredCategories = EVENT_CATEGORIES.filter((c) =>
    c.id !== 'all' && c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '3rem 1.25rem 5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <span className="badge badge-yellow" style={{ marginBottom: 8 }}>
          KATEGORI & DAERAH KONSER
        </span>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 10px 0', letterSpacing: '-0.02em' }}>
          Jelajahi Berdasarkan Kategori & Kota
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: 640, margin: '0 auto' }}>
          Temukan festival musik impian Anda dari berbagai genre favorit atau cari konser di kota terdekat.
        </p>

        {/* Search */}
        <div style={{ maxWidth: 480, margin: '1.75rem auto 0', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            placeholder="Cari kategori atau kota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.75rem', borderRadius: 999 }}
          />
        </div>
      </div>

      {/* 1. Main 8 Concert Categories */}
      <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
        Kategori Konser & Festival
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '3.5rem' }}>
        {filteredCategories.map((cat) => (
          <Link
            key={cat.id}
            to={`/events?category=${encodeURIComponent(cat.id)}`}
            className="concertix-card"
            style={{
              padding: '1.75rem',
              borderRadius: 20,
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.25s',
              border: '1.5px solid var(--border-light)',
            }}
          >
            <div>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--blue-50)', color: 'var(--blue-700)', display: 'grid', placeItems: 'center', marginBottom: 16 }}>
                <Music size={22} />
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px 0' }}>{cat.name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
                {cat.count} Konser & Pertunjukan Aktif
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, paddingTop: 14, borderTop: '1px solid var(--border-light)', color: 'var(--blue-700)', fontWeight: 700, fontSize: '0.875rem' }}>
              <span>Lihat Jadwal</span>
              <ChevronRight size={16} />
            </div>
          </Link>
        ))}
      </div>

      {/* 2. City Hubs */}
      <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
        Kota Penyelenggara Konser
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        {CITIES.filter(c => c !== 'Semua Kota').map((city) => (
          <Link
            key={city}
            to={`/events?city=${encodeURIComponent(city)}`}
            className="concertix-card"
            style={{
              padding: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderRadius: 14,
              color: 'var(--text-main)',
              fontWeight: 700,
            }}
          >
            <MapPin size={18} color="var(--blue-700)" />
            <span>{city}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function RegionsModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();

  return (
    <div className="modal-backdrop-qr" onClick={onClose}>
      <div className="modal-dialog-qr" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 540 }}>
        <button className="modal-close-btn" onClick={onClose}><X size={20} /></button>
        <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 16 }}>Pilih Kategori Konser</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, textAlign: 'left' }}>
          {EVENT_CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
            <button
              key={cat.id}
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem' }}
              onClick={() => {
                navigate(`/events?category=${encodeURIComponent(cat.id)}`);
                onClose();
              }}
            >
              <Music size={14} color="var(--blue-700)" />
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Regions;
