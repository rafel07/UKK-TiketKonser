import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Ticket, CheckCircle2 } from 'lucide-react';
import { concertApi, formatDateTimeID, formatIDR, type OrderRecord } from '../../services/concertApi';

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    concertApi
      .getOrderById(orderId)
      .then((data) => setOrder(data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '3rem 1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Memuat detail pesanan...
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
        <Link to="/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
          <ArrowLeft size={16} /> Kembali ke Riwayat Pesanan
        </Link>
        <div className="concertix-card" style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--bg-card)' }}>
          <h2 style={{ color: 'var(--text-main)', marginBottom: 8 }}>Pesanan tidak ditemukan</h2>
          <Link to="/home" className="btn btn-primary btn-sm">Ke Halaman Home</Link>
        </div>
      </div>
    );
  }

  const ev = order.orderItems?.[0]?.ticketCategory?.event;
  const isPaid = order.status === 'PAID' || order.status === 'COMPLETED';

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
      <Link to="/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Kembali ke Riwayat Pesanan
      </Link>

      <div className="concertix-card" style={{ padding: '2.25rem', background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
              KODE TRANSAKSI RESMI
            </span>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--blue-700)', margin: '4px 0 0 0' }}>
              {order.orderCode}
            </h1>
          </div>
          <span className={`badge ${isPaid ? 'badge-green' : 'badge-yellow'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {isPaid ? (
              <>
                <CheckCircle2 size={13} /> Lunas
              </>
            ) : (
              order.status
            )}
          </span>
        </div>

        {ev && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Konser</span>
              <strong style={{ display: 'block', marginTop: 4, color: 'var(--text-main)' }}>{ev.title}</strong>
            </div>

            <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tanggal & Waktu</span>
              <strong style={{ display: 'block', marginTop: 4, color: 'var(--text-main)' }}>{formatDateTimeID(ev.eventDate)}</strong>
            </div>

            <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lokasi Venue</span>
              <strong style={{ display: 'block', marginTop: 4, color: 'var(--text-main)' }}>{ev.location}</strong>
            </div>

            <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Metode Pembayaran</span>
              <strong style={{ display: 'block', marginTop: 4, color: 'var(--blue-700)' }}>{order.paymentMethod}</strong>
            </div>
          </div>
        )}

        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1rem' }}>Rincian Tiket</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: '1.5rem' }}>
          {(order.orderItems || []).map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)' }}>
              <span>
                {item.ticketCategory.name} ({item.quantity}x)
              </span>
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
            Halaman Pembayaran
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailPage;
