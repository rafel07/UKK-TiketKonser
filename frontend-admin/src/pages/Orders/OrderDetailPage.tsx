import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Ticket, CheckCircle2 } from 'lucide-react';
import { TicketStore } from '../../services/ticketStore';
import { formatIDR } from '../../services/eventData';

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const order = (orderId ? TicketStore.getOrder(orderId) : undefined) || TicketStore.getOrders()[0];

  if (!order) {
    return (
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
        <Link to="/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
          <ArrowLeft size={16} /> Kembali ke Riwayat Pesanan
        </Link>
        <div className="concertix-card" style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--bg-card)' }}>
          <h2 style={{ color: 'var(--text-main)', marginBottom: 8 }}>Pesanan tidak ditemukan</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Anda belum memiliki transaksi pesanan dengan kode tersebut.</p>
          <Link to="/events" className="btn btn-primary btn-sm">Jelajahi Konser</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
      <Link to="/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Kembali ke Riwayat Pesanan
      </Link>

      <div className="concertix-card" style={{ padding: '2.25rem', background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>KODE TRANSAKSI RESMI</span>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--blue-700)', margin: '4px 0 0 0' }}>{order.orderCode}</h1>
          </div>
          <span className={`badge ${order.paymentStatus === 'VERIFIED' ? 'badge-green' : 'badge-yellow'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {order.paymentStatus === 'VERIFIED' ? <><CheckCircle2 size={13} /> Lunas & Terverifikasi</> : 'Menunggu Pembayaran'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Konser</span>
            <strong style={{ display: 'block', marginTop: 4, color: 'var(--text-main)', fontSize: '1rem' }}>{order.eventTitle}</strong>
          </div>

          <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tanggal & Waktu</span>
            <strong style={{ display: 'block', marginTop: 4, color: 'var(--text-main)', fontSize: '1rem' }}>{order.eventDate} &bull; {order.eventTime}</strong>
          </div>

          <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lokasi Venue</span>
            <strong style={{ display: 'block', marginTop: 4, color: 'var(--text-main)', fontSize: '1rem' }}>{order.venueName}</strong>
          </div>

          <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Metode Pembayaran</span>
            <strong style={{ display: 'block', marginTop: 4, color: 'var(--blue-700)', fontSize: '1rem' }}>{order.paymentMethod}</strong>
          </div>
        </div>

        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1rem' }}>Rincian Tiket</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: '1.5rem' }}>
          {order.items.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)' }}>
              <span>{item.categoryName} ({item.quantity}x)</span>
              <strong>{formatIDR(item.subtotal)}</strong>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, fontSize: '1.2rem', fontWeight: 900 }}>
            <span>Total Pembayaran</span>
            <span style={{ color: 'var(--blue-700)' }}>{formatIDR(order.totalAmount)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/tickets" className="btn btn-primary">
            <Ticket size={16} /> Buka E-Ticket
          </Link>
          <Link to={`/payment/${order.orderCode}`} className="btn btn-secondary">
            Detail Pembayaran Midtrans
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailPage;
