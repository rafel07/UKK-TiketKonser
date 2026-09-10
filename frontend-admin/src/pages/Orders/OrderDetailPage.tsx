import { useParams, Link } from 'react-router-dom';

const SAMPLE_ORDER = {
  id: 'ORD-2026001',
  date: '2026-08-31',
  event: 'AMMARUL VS JEKA',
  ticket: 'VIP',
  quantity: 1,
  total: 3200000,
  paymentMethod: 'QRIS',
  paymentStatus: 'PAID',
  ticketStatus: 'VALID',
};

const formatMoney = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export function OrderDetailPage() {
  const { orderId } = useParams();
  const order = { ...SAMPLE_ORDER, id: orderId || SAMPLE_ORDER.id };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ color: '#94a3b8' }}>Order ID</div>
            <h2 style={{ marginTop: 4 }}>{order.id}</h2>
          </div>
          <span className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>{order.paymentStatus}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 20 }}>
          <div className="glass-card" style={{ padding: 18 }}><div style={{ color: '#94a3b8' }}>Tanggal transaksi</div><div style={{ marginTop: 8, fontWeight: 600 }}>{order.date}</div></div>
          <div className="glass-card" style={{ padding: 18 }}><div style={{ color: '#94a3b8' }}>Event</div><div style={{ marginTop: 8, fontWeight: 600 }}>{order.event}</div></div>
          <div className="glass-card" style={{ padding: 18 }}><div style={{ color: '#94a3b8' }}>Ticket</div><div style={{ marginTop: 8, fontWeight: 600 }}>{order.ticket}</div></div>
          <div className="glass-card" style={{ padding: 18 }}><div style={{ color: '#94a3b8' }}>Quantity</div><div style={{ marginTop: 8, fontWeight: 600 }}>{order.quantity}</div></div>
          <div className="glass-card" style={{ padding: 18 }}><div style={{ color: '#94a3b8' }}>Total</div><div style={{ marginTop: 8, fontWeight: 600 }}>{formatMoney(order.total)}</div></div>
          <div className="glass-card" style={{ padding: 18 }}><div style={{ color: '#94a3b8' }}>Payment Method</div><div style={{ marginTop: 8, fontWeight: 600 }}>{order.paymentMethod}</div></div>
        </div>

        <div style={{ marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" to="/tickets/TIX-1001">Download Ticket</Link>
          <Link className="btn btn-secondary" to="/tickets/TIX-1001">Lihat QR</Link>
          <button className="btn btn-secondary">Request Refund</button>
        </div>
      </div>
    </div>
  );
}
