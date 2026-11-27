import { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Ticket, ShieldCheck, CheckCircle2, Plus, Minus, ArrowRight, Flame } from 'lucide-react';
import { INITIAL_EVENTS, formatIDR } from '../../services/eventData';
import type { EventItem } from '../../services/eventData';
import { useAuth } from '../../context/AuthContext';

export function TicketSelection() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const event: EventItem = useMemo(() => {
    return INITIAL_EVENTS.find((e) => e.id === id) || INITIAL_EVENTS[0];
  }, [id]);

  const [ticketCounts, setTicketCounts] = useState<Record<number, number>>({
    [event.ticketCategories[1]?.id || event.ticketCategories[0].id]: 1,
  });

  const adjustQuantity = (catId: number, delta: number, quota: number, sold: number) => {
    const available = quota - sold;
    const current = ticketCounts[catId] || 0;
    const next = Math.max(0, current + delta);
    if (next <= Math.min(available, 6)) {
      setTicketCounts((prev) => ({ ...prev, [catId]: next }));
    }
  };

  const selectedItems = useMemo(() => {
    return event.ticketCategories
      .filter((cat) => (ticketCounts[cat.id] || 0) > 0)
      .map((cat) => ({
        categoryId: cat.id,
        categoryName: cat.name,
        price: cat.price,
        quantity: ticketCounts[cat.id],
        subtotal: cat.price * ticketCounts[cat.id],
      }));
  }, [event.ticketCategories, ticketCounts]);

  const totalTickets = selectedItems.reduce((acc, it) => acc + it.quantity, 0);
  const subtotal = selectedItems.reduce((acc, it) => acc + it.subtotal, 0);
  const serviceFee = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + serviceFee;

  const handleNext = () => {
    if (totalTickets === 0) return;
    const bookingPayload = {
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.dateFormatted,
      eventTime: event.time,
      venueName: event.venueName || event.location,
      posterImage: event.posterImage,
      items: selectedItems,
      subtotal,
      serviceFee,
      grandTotal,
    };
    localStorage.setItem('concertix_current_booking', JSON.stringify(bookingPayload));

    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent('/checkout')}`);
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 1.25rem' }}>
      {/* Back Button */}
      <Link to={`/events/${event.id}`} className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Kembali ke Detail Event
      </Link>

      {/* Progress Steps Header */}
      <div className="concertix-card" style={{ padding: '1.25rem 2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-yellow" style={{ marginBottom: 6 }}>LANGKAH 1 DARI 3</span>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>Pilih Kategori Tiket Konser</h2>
            <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>{event.title}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontWeight: 700, color: 'var(--blue-700)' }}>1. Pilih Tiket</span>
            <span style={{ color: 'var(--text-light)' }}>&rarr;</span>
            <span style={{ color: 'var(--text-muted)' }}>2. Checkout</span>
            <span style={{ color: 'var(--text-light)' }}>&rarr;</span>
            <span style={{ color: 'var(--text-muted)' }}>3. Pembayaran</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '2rem', alignItems: 'flex-start' }}>
        {/* Categories List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {event.ticketCategories.map((cat) => {
            const count = ticketCounts[cat.id] || 0;
            const available = cat.quota - cat.sold;
            const isSoldOut = available <= 0;

            return (
              <div
                key={cat.id}
                className="concertix-card"
                style={{
                  padding: '1.5rem',
                  border: count > 0 ? '2px solid var(--blue-600)' : '1px solid var(--border-light)',
                  background: count > 0 ? 'var(--blue-50)' : 'var(--bg-card)',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px 0' }}>{cat.name}</h3>
                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--blue-700)' }}>
                      {formatIDR(cat.price)}
                    </div>
                  </div>

                  {/* Stepper */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 10, padding: 4 }}>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => adjustQuantity(cat.id, -1, cat.quota, cat.sold)}
                      disabled={count === 0}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ minWidth: 28, textAlign: 'center', fontWeight: 800 }}>{count}</span>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => adjustQuantity(cat.id, 1, cat.quota, cat.sold)}
                      disabled={isSoldOut || count >= available || count >= 6}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div style={{ margin: '0.75rem 0' }}>
                  {isSoldOut ? (
                    <span className="badge badge-red">Habis Terjual</span>
                  ) : available <= 30 ? (
                    <span className="badge badge-red" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Flame size={13} /> Sisa {available} tiket</span>
                  ) : (
                    <span className="badge badge-green">Tersedia</span>
                  )}
                </div>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, borderTop: '1px dashed var(--border-light)', paddingTop: 10, margin: 0 }}>
                  {cat.benefits.map((b, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-body)' }}>
                      <CheckCircle2 size={13} color="var(--blue-600)" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Order Summary Box */}
        <div className="concertix-card" style={{ padding: '1.75rem', position: 'sticky', top: 90 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Ticket size={20} color="var(--blue-700)" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Ringkasan Pesanan</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {selectedItems.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Belum ada tiket yang dipilih.</p>
            ) : (
              selectedItems.map((it) => (
                <div key={it.categoryId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span>{it.categoryName} &times; {it.quantity}</span>
                  <strong>{formatIDR(it.subtotal)}</strong>
                </div>
              ))
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <span>Subtotal</span>
              <span>{formatIDR(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <span>Biaya Layanan (5%)</span>
              <span>{formatIDR(serviceFee)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 900, marginTop: 4 }}>
              <span>Total Pembayaran</span>
              <span style={{ color: 'var(--blue-700)' }}>{formatIDR(grandTotal)}</span>
            </div>
          </div>

          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '1.5rem' }}
            disabled={totalTickets === 0}
            onClick={handleNext}
          >
            Lanjut ke Data Pemesan ({totalTickets}) <ArrowRight size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 12 }}>
            <ShieldCheck size={15} color="#10b981" />
            <span>Garansi Tiket Resmi 100% Concertix</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TicketSelection;
