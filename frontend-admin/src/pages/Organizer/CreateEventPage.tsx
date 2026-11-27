import { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Plus,
  Trash2,
  CheckCircle2,
  Music,
  Tag,
  FileText,
  Send,
  Eye
} from 'lucide-react';
import { animate, stagger } from 'animejs';
import { FloatingOrbs } from '../../components/Animated/FloatingOrbs';
import { LiveTimerWidget } from '../../components/Animated/LiveTimerWidget';

interface TicketTier {
  id: string;
  name: string;
  price: string;
  quantity: string;
  status: 'Active' | 'Presale' | 'Sold Out';
}

const CATEGORIES = ['Konser Musik', 'Festival', 'Seminar', 'Olahraga', 'Atraksi'];

export function CreateEventPage() {
  const [form, setForm] = useState({
    eventName: '',
    slug: '',
    category: 'Konser Musik',
    venue: '',
    city: 'Jakarta',
    date: '2026-10-10',
    startTime: '19:00',
    endTime: '22:00',
    description: '',
  });

  const [tiers, setTiers] = useState<TicketTier[]>([
    { id: '1', name: 'VIP Ring Side', price: '2500000', quantity: '100', status: 'Active' },
    { id: '2', name: 'Tribune A', price: '200000', quantity: '500', status: 'Active' },
  ]);

  const [submitted, setSubmitted] = useState(false);
  const previewCardRef = useRef<HTMLDivElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Staggered entrance for form sections and live preview
    animate('.create-event-stagger', {
      opacity: [0, 1],
      translateY: [24, 0],
      scale: [0.97, 1],
      delay: stagger(75, { start: 80 }),
      duration: 650,
      ease: 'outBack(1.3)',
    });
  }, []);

  const updateField = (field: string, value: string) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === 'eventName') {
        next.slug = value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-');
      }
      return next;
    });
  };

  const handleCategorySelect = (cat: string, e: React.MouseEvent<HTMLButtonElement>) => {
    updateField('category', cat);
    animate(e.currentTarget, {
      scale: [0.9, 1.08, 1],
      duration: 380,
      ease: 'outBack(2)',
    });
  };

  const handleAddTier = () => {
    const newId = String(Date.now());
    setTiers((prev) => [
      ...prev,
      { id: newId, name: 'Festival Pass', price: '450000', quantity: '300', status: 'Active' },
    ]);
    setTimeout(() => {
      const el = document.getElementById(`tier-row-${newId}`);
      if (el) {
        animate(el, {
          opacity: [0, 1],
          translateX: [-20, 0],
          scale: [0.95, 1],
          duration: 450,
          ease: 'outBack(1.5)',
        });
      }
    }, 20);
  };

  const handleRemoveTier = (id: string) => {
    if (tiers.length <= 1) return;
    setTiers((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTier = (id: string, field: keyof TicketTier, value: string) => {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (previewCardRef.current) {
      animate(previewCardRef.current, {
        scale: [1, 1.04, 1],
        duration: 500,
        ease: 'outBack(1.6)',
      });
    }
    setTimeout(() => {
      if (successRef.current) {
        animate(successRef.current, {
          opacity: [0, 1],
          translateY: [-16, 0],
          scale: [0.94, 1],
          duration: 500,
          ease: 'outBack(1.5)',
        });
      }
    }, 20);
  };

  const formatPricePreview = (val: string) => {
    const num = Number(val.replace(/\D/g, '')) || 0;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
  };

  const lowestPrice = tiers.reduce((min, t) => {
    const p = Number(t.price.replace(/\D/g, '')) || 0;
    return p > 0 && (min === 0 || p < min) ? p : min;
  }, 0);

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Animated Hero Banner */}
      <div
        className="create-event-stagger"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #0a192f 0%, #1e3a8a 60%, #2563eb 100%)',
          borderRadius: 24,
          padding: '2rem 2.25rem',
          color: '#ffffff',
          marginBottom: 24,
          boxShadow: '0 16px 36px rgba(15, 23, 42, 0.16)',
        }}
      >
        <FloatingOrbs />
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="badge badge-yellow" style={{ marginBottom: 10, display: 'inline-flex' }}>
              <Sparkles size={13} /> CONCERTIX EVENT STUDIO
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, margin: 0, color: '#ffffff', letterSpacing: '-0.02em' }}>
              Create New Concert & Event
            </h1>
            <p style={{ color: '#cbd5e1', margin: '6px 0 0 0', fontSize: '0.95rem' }}>
              Lengkapi detail acara, atur kategori tiket, dan lihat pratinjau kartu event secara real-time.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <LiveTimerWidget compact title="PUBLIKASI LIVE" initialSeconds={7200} />
          </div>
        </div>
      </div>

      {/* Success Banner */}
      {submitted && (
        <div
          ref={successRef}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '1rem 1.5rem',
            borderRadius: 16,
            background: '#ecfdf5',
            border: '1.5px solid #10b981',
            color: '#065f46',
            marginBottom: 24,
            boxShadow: '0 8px 20px rgba(16, 185, 129, 0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CheckCircle2 size={24} color="#10b981" />
            <div>
              <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                Event "{form.eventName || 'Konser Baru'}" Siap Dipublikasikan!
              </div>
              <div style={{ fontSize: '0.85rem', color: '#047857' }}>
                {tiers.length} kategori tiket telah dikonfigurasi untuk tanggal {form.date}.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="btn btn-sm"
            style={{ background: '#10b981', color: '#ffffff', fontWeight: 700 }}
          >
            Tutup
          </button>
        </div>
      )}

      {/* 2-Column Studio Grid */}
      <div className="create-event-grid">
        {/* LEFT: Animated Form Card */}
        <form onSubmit={handleSubmit} className="glass-card create-event-stagger" style={{ display: 'grid', gap: 22, padding: '2rem', minWidth: 0 }}>
          {/* Section 1: Basic Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--blue-50, #eff6ff)', color: 'var(--blue-700, #1d4ed8)', display: 'grid', placeItems: 'center' }}>
                <Music size={17} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Informasi Utama Event</h3>
            </div>

            <div className="create-event-2col">
              <div>
                <label className="form-label">Event Name</label>
                <input
                  className="form-control"
                  placeholder="Contoh: Coldplay World Tour 2026"
                  value={form.eventName}
                  onChange={(e) => updateField('eventName', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="form-label">URL Slug (Otomatis)</label>
                <input
                  className="form-control"
                  placeholder="coldplay-world-tour-2026"
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                />
              </div>
            </div>

            {/* Interactive Category Pills */}
            <div style={{ marginTop: 16 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Tag size={14} color="var(--blue-700)" /> Category
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                {CATEGORIES.map((cat) => {
                  const active = form.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={(e) => handleCategorySelect(cat, e)}
                      style={{
                        padding: '0.5rem 1rem',
                        borderRadius: 999,
                        border: active ? '1.5px solid var(--blue-700)' : '1.5px solid var(--border-light)',
                        background: active ? 'var(--blue-700)' : '#f8fafc',
                        color: active ? '#ffffff' : 'var(--text-body)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: active ? '0 4px 12px rgba(29, 78, 216, 0.25)' : 'none',
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <FileText size={14} color="var(--blue-700)" /> Description
              </label>
              <textarea
                className="form-control"
                rows={4}
                placeholder="Ceritakan konsep konser, guest star, dan pengalaman menarik bagi penonton..."
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
              />
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--border-light)' }} />

          {/* Section 2: Schedule & Venue */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: '#fef9c3', color: '#ca8a04', display: 'grid', placeItems: 'center' }}>
                <Calendar size={17} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Jadwal & Lokasi Venue</h3>
            </div>

            <div className="create-event-3col">
              <div>
                <label className="form-label">Date</label>
                <input type="date" className="form-control" value={form.date} onChange={(e) => updateField('date', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Start Time</label>
                <input type="time" className="form-control" value={form.startTime} onChange={(e) => updateField('startTime', e.target.value)} />
              </div>
              <div>
                <label className="form-label">End Time</label>
                <input type="time" className="form-control" value={form.endTime} onChange={(e) => updateField('endTime', e.target.value)} />
              </div>
            </div>

            <div className="create-event-2col" style={{ marginTop: 16 }}>
              <div>
                <label className="form-label">City</label>
                <input className="form-control" value={form.city} onChange={(e) => updateField('city', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Venue Name</label>
                <input
                  className="form-control"
                  placeholder="Contoh: Gelora Bung Karno Stadium"
                  value={form.venue}
                  onChange={(e) => updateField('venue', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--border-light)' }} />

          {/* Section 3: Ticket Types */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: '#ecfdf5', color: '#059669', display: 'grid', placeItems: 'center' }}>
                  <Ticket size={17} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Kategori Tiket ({tiers.length})</h3>
              </div>

              <button
                type="button"
                onClick={handleAddTier}
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
              >
                <Plus size={15} /> Tambah Kategori
              </button>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {tiers.map((tier) => (
                <div
                  key={tier.id}
                  id={`tier-row-${tier.id}`}
                  className="tier-row-grid"
                  style={{
                    padding: '12px 14px',
                    borderRadius: 14,
                    background: '#f8fafc',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Nama Kategori</label>
                    <input
                      className="form-control"
                      value={tier.name}
                      onChange={(e) => updateTier(tier.id, 'name', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Harga (Rp)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={tier.price}
                      onChange={(e) => updateTier(tier.id, 'price', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Kuota</label>
                    <input
                      type="number"
                      className="form-control"
                      value={tier.quantity}
                      onChange={(e) => updateTier(tier.id, 'quantity', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Status</label>
                    <select
                      className="form-control"
                      value={tier.status}
                      onChange={(e) => updateTier(tier.id, 'status', e.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Presale">Presale</option>
                      <option value="Sold Out">Sold Out</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveTier(tier.id)}
                    disabled={tiers.length <= 1}
                    title="Hapus kategori"
                    style={{
                      padding: '0.7rem',
                      borderRadius: 10,
                      border: 'none',
                      background: tiers.length <= 1 ? '#e2e8f0' : '#fee2e2',
                      color: tiers.length <= 1 ? '#94a3b8' : '#ef4444',
                      cursor: tiers.length <= 1 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                padding: '0.9rem 2rem',
                fontWeight: 800,
                fontSize: '1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                borderRadius: 14,
              }}
            >
              <Send size={18} /> Publish Event Sekarang
            </button>
          </div>
        </form>

        {/* RIGHT: Live Interactive Event Preview */}
        <div className="create-event-stagger" style={{ position: 'sticky', top: 96 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
            <Eye size={14} color="var(--blue-700)" /> LIVE BUYER PREVIEW
          </div>

          <div
            ref={previewCardRef}
            className="concertix-card concertix-card-hover"
            style={{
              overflow: 'hidden',
              borderRadius: 22,
              border: '1.5px solid var(--blue-200)',
              background: '#ffffff',
            }}
          >
            {/* Dynamic Poster Gradient */}
            <div
              style={{
                position: 'relative',
                height: 200,
                background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #7c3aed 100%)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: '#ffffff',
                overflow: 'hidden',
              }}
            >
              <FloatingOrbs />
              <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-yellow">{form.category}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, background: 'rgba(0,0,0,0.4)', padding: '4px 10px', borderRadius: 999 }}>
                  {form.city || 'Jakarta'}
                </span>
              </div>

              <div style={{ position: 'relative', zIndex: 2 }}>
                <div style={{ fontSize: '0.72rem', color: '#93c5fd', fontWeight: 700, letterSpacing: '0.06em' }}>
                  CONCERTIX OFFICIAL EVENT
                </div>
                <h3 style={{ margin: '4px 0 0 0', fontSize: '1.4rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.2 }}>
                  {form.eventName || 'Nama Konser Impian Anda'}
                </h3>
              </div>
            </div>

            {/* Card Body */}
            <div style={{ padding: '1.35rem' }}>
              <div style={{ display: 'grid', gap: 8, fontSize: '0.88rem', color: 'var(--text-body)', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={15} color="var(--blue-700)" />
                  <span>{form.date || '2026-10-10'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={15} color="var(--blue-700)" />
                  <span>{form.startTime} - {form.endTime} WIB</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={15} color="var(--blue-700)" />
                  <span>{form.venue || 'Lokasi Venue Konser'}, {form.city || 'Jakarta'}</span>
                </div>
              </div>

              <div style={{ padding: '12px 14px', borderRadius: 12, background: '#f8fafc', border: '1px solid var(--border-light)', marginBottom: 16 }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Tiket Mulai Dari
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--blue-700)' }}>
                  {formatPricePreview(String(lowestPrice))}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {tiers.map((t) => (
                  <span
                    key={t.id}
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: 8,
                      background: '#eff6ff',
                      color: '#1d4ed8',
                    }}
                  >
                    {t.name} ({t.quantity})
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
