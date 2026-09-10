import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const MOCK_TICKETS = [
  { id: 1, name: 'VIP', price: 2500000, quota: 12, benefits: ['Akses VVIP', 'Merch exclusive', 'Priority entry'] },
  { id: 2, name: 'Festival', price: 350000, quota: 28, benefits: ['Area festival', 'Akses umum', 'Minuman gratis'] },
  { id: 3, name: 'Tribune A', price: 750000, quota: 45, benefits: ['Kursi paling dekat', 'Tampilan jelas'] },
  { id: 4, name: 'Tribune B', price: 500000, quota: 0, benefits: ['Akses tribun', 'Standar entry'] },
];

const formatMoney = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export function TicketSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticketCounts, setTicketCounts] = useState<Record<number, number>>({ 1: 1, 2: 2, 3: 1 });

  const selectedTickets = useMemo(() => {
    return MOCK_TICKETS.map((ticket) => ({
      ...ticket,
      quantity: ticketCounts[ticket.id] ?? 0,
      subtotal: (ticketCounts[ticket.id] ?? 0) * ticket.price,
    }));
  }, [ticketCounts]);

  const subtotal = selectedTickets.reduce((sum, item) => sum + item.subtotal, 0);
  const serviceFee = subtotal * 0.05;
  const discount = 100000;
  const total = subtotal + serviceFee - discount;

  const adjustQuantity = (ticketId: number, delta: number) => {
    const current = ticketCounts[ticketId] ?? 0;
    const next = Math.max(0, current + delta);
    const ticket = MOCK_TICKETS.find((item) => item.id === ticketId);
    if (ticket && next <= ticket.quota) {
      setTicketCounts((prev) => ({ ...prev, [ticketId]: next }));
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <button className="btn btn-secondary" onClick={() => navigate(`/events/${id}`)} style={{ marginBottom: 20 }}>
        <ArrowLeft size={18} /> Kembali
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '1.5rem' }}>
        <div className="glass-card">
          <h2 style={{ marginBottom: 20 }}>Pilih Tiket</h2>
          {MOCK_TICKETS.map((ticket) => {
            const quantity = ticketCounts[ticket.id] ?? 0;
            const soldOut = ticket.quota === 0;
            return (
              <div key={ticket.id} className="glass-card" style={{ marginBottom: 16, padding: 18, background: 'rgba(15, 23, 42, 0.75)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <div>
                    <h3>{ticket.name}</h3>
                    <p style={{ color: '#FDB827', fontWeight: 700 }}>{formatMoney(ticket.price)}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button className="btn btn-secondary" onClick={() => adjustQuantity(ticket.id, -1)} disabled={quantity === 0}>-</button>
                    <strong style={{ minWidth: 28, textAlign: 'center' }}>{quantity}</strong>
                    <button className="btn btn-primary" onClick={() => adjustQuantity(ticket.id, 1)} disabled={soldOut || quantity >= ticket.quota}>+</button>
                  </div>
                </div>

                <div style={{ color: '#cbd5e1', fontSize: 14, marginTop: 12 }}>
                  {soldOut ? 'Sold out' : `${ticket.quota} tiket tersedia`}<br />
                  {ticket.benefits.map((benefit) => `• ${benefit}`).join('  ')}
                </div>
              </div>
            );
          })}
        </div>

        <div className="glass-card" style={{ height: 'fit-content' }}>
          <h3>Ringkasan</h3>
          <div style={{ marginTop: 18, display: 'grid', gap: 10 }}>
            {selectedTickets.filter((item) => item.quantity > 0).map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', color: '#e2e8f0' }}>
                <span>{item.name} x {item.quantity}</span>
                <strong>{formatMoney(item.subtotal)}</strong>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 18, paddingTop: 18, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Service fee</span><span>{formatMoney(serviceFee)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><span>- {formatMoney(discount)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700 }}><span>Total</span><span>{formatMoney(total)}</span></div>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 20 }}
            onClick={() => navigate('/checkout')}
            disabled={selectedTickets.every((item) => item.quantity === 0)}
          >
            Lanjut Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
