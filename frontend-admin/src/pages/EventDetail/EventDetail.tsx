import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  Mic2,
  Ticket,
  Plus,
  Minus,
  AlertCircle,
} from 'lucide-react';
import './EventDetail.css';
import { useAuth } from '../../context/AuthContext';
import {
  concertApi,
  extractErrorMessage,
  formatDateTimeID,
  formatIDR,
  type EventRecord,
} from '../../services/concertApi';

export function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState<EventRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedCounts, setSelectedCounts] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    concertApi
      .getEventById(id)
      .then((data) => {
        setEvent(data);
        const firstAvailable = data.ticketCategories.find((c) => c.available > 0);
        if (firstAvailable) {
          setSelectedCounts({ [firstAvailable.id]: 1 });
        } else {
          setSelectedCounts({});
        }
      })
      .catch((err) => setErrorMsg(extractErrorMessage(err, 'Event tidak ditemukan')))
      .finally(() => setLoading(false));
  }, [id]);

  const adjustQuantity = (catId: number, delta: number, available: number) => {
    const current = selectedCounts[catId] || 0;
    const next = Math.max(0, current + delta);
    if (next <= Math.min(available, 10)) {
      setSelectedCounts((prev) => ({
        ...prev,
        [catId]: next,
      }));
    }
  };

  const selectedItems = useMemo(() => {
    if (!event) return [];
    return event.ticketCategories
      .filter((cat) => (selectedCounts[cat.id] || 0) > 0)
      .map((cat) => ({
        categoryId: cat.id,
        categoryName: cat.name,
        price: Number(cat.price),
        quantity: selectedCounts[cat.id],
        subtotal: Number(cat.price) * selectedCounts[cat.id],
      }));
  }, [event, selectedCounts]);

  const totalTickets = selectedItems.reduce((acc, it) => acc + it.quantity, 0);
  const totalAmount = selectedItems.reduce((acc, it) => acc + it.subtotal, 0);

  const handleProceedToCheckout = () => {
    if (!event || totalTickets === 0) return;

    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/events/${event.id}`)}`);
      return;
    }

    if (user.role !== 'USER') {
      setErrorMsg('Pemesanan tiket hanya dapat dilakukan menggunakan akun Pembeli (USER).');
      return;
    }

    const bookingPayload = {
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.event_date,
      location: event.location,
      city: event.city,
      artistName: event.artist?.name,
      posterImage: event.image,
      items: selectedItems,
      totalAmount,
    };

    localStorage.setItem('concertix_current_booking', JSON.stringify(bookingPayload));
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Memuat detail konser dan kategori tiket...
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="concertix-card" style={{ padding: '3rem', background: 'var(--bg-card)' }}>
          <AlertCircle size={44} color="var(--danger)" style={{ margin: '0 auto 12px' }} />
          <h2>{errorMsg || 'Event Tidak Ditemukan'}</h2>
          <Link to="/home" className="btn btn-primary" style={{ marginTop: 12 }}>
            Kembali ke Home
          </Link>
        </div>
      </div>
    );
  }

  const isClosed = event.sale_status === 'CLOSED';

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '2rem 1.25rem 5rem' }}>
      <Link to="/home" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <ArrowLeft size={16} /> Kembali ke Home
      </Link>

      <div
        className="concertix-card"
        style={{
          overflow: 'hidden',
          marginBottom: '2rem',
          background: 'var(--bg-card)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        }}
      >
        <div style={{ minHeight: 280, background: '#0f172a' }}>
          <img
            src={event.image || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop'}
            alt={event.title}
            style={{ width: '100%', height: '100%', maxHeight: 380, objectFit: 'cover', display: 'block' }}
          />
        </div>

        <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <span className="badge badge-blue">{event.category || 'Concert'}</span>
              {event.genre && <span className="badge badge-yellow">{event.genre}</span>}
              <span className={`badge ${isClosed ? 'badge-red' : 'badge-green'}`}>
                {isClosed ? 'Penjualan Ditutup' : 'Penjualan Dibuka'}
              </span>
            </div>

            <h1 style={{ fontSize: '1.9rem', fontWeight: 900, margin: '0 0 14px', color: 'var(--text-main)' }}>
              {event.title}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--text-body)', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Mic2 size={18} color="var(--blue-700)" />
                <strong>Artist: {event.artist?.name}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Calendar size={18} color="var(--blue-700)" />
                <span>{formatDateTimeID(event.event_date)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <MapPin size={18} color="var(--blue-700)" />
                <span>
                  {event.location}
                  {event.city ? `, ${event.city}` : ''}
                </span>
              </div>
            </div>

            {event.description && (
              <p style={{ marginTop: 16, color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.92rem' }}>
                {event.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="concertix-card" style={{ padding: '0.9rem 1.25rem', marginBottom: 16, background: 'var(--danger-bg)', color: 'var(--danger)', fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.4rem', fontWeight: 900 }}>Pilih Kategori Tiket</h2>

          {event.ticketCategories.length === 0 ? (
            <div className="concertix-card" style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--bg-card)' }}>
              <Ticket size={36} color="var(--text-muted)" style={{ margin: '0 auto 10px' }} />
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Admin belum menambahkan kategori tiket untuk event ini.
              </p>
            </div>
          ) : (
            event.ticketCategories.map((cat) => {
              const qty = selectedCounts[cat.id] || 0;
              const available = Number(cat.available || 0);
              const soldOut = available <= 0 || isClosed;

              return (
                <div
                  key={cat.id}
                  className="concertix-card"
                  style={{
                    padding: '1.35rem',
                    background: qty > 0 ? 'var(--blue-50)' : 'var(--bg-card)',
                    border: qty > 0 ? '2px solid var(--blue-600)' : '1px solid var(--border-light)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', fontSize: '1.15rem', fontWeight: 800 }}>{cat.name}</h3>
                      <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--blue-700)' }}>
                        {formatIDR(cat.price)}
                      </div>
                      {cat.description && (
                        <p style={{ margin: '6px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {cat.description}
                        </p>
                      )}
                      <div style={{ marginTop: 8 }}>
                        {soldOut ? (
                          <span className="badge badge-red">
                            {isClosed ? 'Penjualan Ditutup' : 'Habis Terjual'}
                          </span>
                        ) : (
                          <span className="badge badge-green">Tersisa {available} tiket</span>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: '#ffffff',
                        border: '1px solid var(--border-light)',
                        borderRadius: 10,
                        padding: 4,
                      }}
                    >
                      <button
                        type="button"
                        className="stepper-btn"
                        onClick={() => adjustQuantity(cat.id, -1, available)}
                        disabled={qty === 0}
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{ minWidth: 26, textAlign: 'center', fontWeight: 800 }}>{qty}</span>
                      <button
                        type="button"
                        className="stepper-btn"
                        onClick={() => adjustQuantity(cat.id, 1, available)}
                        disabled={soldOut || qty >= available || qty >= 10}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="concertix-card" style={{ padding: '1.75rem', background: 'var(--bg-card)', position: 'sticky', top: 96 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '1.2rem', fontWeight: 800 }}>Ringkasan Pemesanan</h3>

          {selectedItems.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Pilih minimal 1 tiket dari kategori di sebelah kiri untuk melanjutkan pemesanan.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {selectedItems.map((it) => (
                <div
                  key={it.categoryId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.92rem',
                    paddingBottom: 8,
                    borderBottom: '1px solid var(--border-light)',
                  }}
                >
                  <span>
                    {it.categoryName} ({it.quantity}x)
                  </span>
                  <strong>{formatIDR(it.subtotal)}</strong>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, fontSize: '1.15rem', fontWeight: 900 }}>
                <span>Total</span>
                <span style={{ color: 'var(--blue-700)' }}>{formatIDR(totalAmount)}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary"
            disabled={totalTickets === 0 || isClosed}
            onClick={handleProceedToCheckout}
            style={{ width: '100%', padding: '0.9rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            Lanjutkan ke Pemesanan <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default EventDetail;
