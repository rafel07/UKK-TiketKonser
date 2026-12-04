import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Ticket, AlertCircle, CreditCard, ShieldCheck, ArrowLeft, QrCode } from 'lucide-react';
import './Payment.css';
import {
  concertApi,
  extractErrorMessage,
  formatDateTimeID,
  formatIDR,
  type OrderRecord,
} from '../../services/concertApi';

export function PaymentPage() {
  const { orderId } = useParams<{ orderId: string }>();

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadOrder = async () => {
    if (!orderId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await concertApi.getOrderById(orderId);
      setOrder(data);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memuat detail pesanan'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrder();
  }, [orderId]);

  const handleConfirmPayment = async () => {
    if (!order) return;
    setIsPaying(true);
    setErrorMsg(null);
    try {
      const updated = await concertApi.payOrder(order.orderCode, order.paymentMethod);
      setOrder(updated);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal mengonfirmasi pembayaran'));
    } finally {
      setIsPaying(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Memuat detail pembayaran dari database...
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="concertix-card" style={{ padding: '3rem', background: 'var(--bg-card)' }}>
          <AlertCircle size={44} color="var(--danger)" style={{ margin: '0 auto 12px' }} />
          <h2>{errorMsg || 'Pesanan Tidak Ditemukan'}</h2>
          <Link to="/orders" className="btn btn-primary" style={{ marginTop: 12 }}>
            Ke Riwayat Pesanan
          </Link>
        </div>
      </div>
    );
  }

  const isPaid = order.status === 'PAID' || order.status === 'COMPLETED';
  const eventInfo = order.orderItems?.[0]?.ticketCategory?.event;

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '2rem 1.25rem 5rem' }}>
      <Link to="/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <ArrowLeft size={16} /> Kembali ke Riwayat Pesanan
      </Link>

      {errorMsg && (
        <div className="concertix-card" style={{ padding: '0.9rem 1.25rem', marginBottom: 16, background: 'var(--danger-bg)', color: 'var(--danger)', fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}

      <div className="concertix-card" style={{ padding: '2rem', background: 'var(--bg-card)', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Kode Pesanan Resmi
            </span>
            <h1 style={{ margin: '4px 0 0', fontSize: '1.75rem', fontWeight: 900, color: 'var(--blue-700)', fontFamily: 'var(--font-mono)' }}>
              {order.orderCode}
            </h1>
          </div>

          <span className={`badge ${isPaid ? 'badge-green' : order.status === 'PENDING' ? 'badge-yellow' : 'badge-red'}`} style={{ fontSize: '0.9rem', padding: '0.45rem 1rem' }}>
            {isPaid ? 'LUNAS • E-TICKET AKTIF' : order.status}
          </span>
        </div>

        {eventInfo && (
          <div style={{ padding: '1rem 1.25rem', borderRadius: 14, background: 'var(--bg-card-muted)', marginBottom: 18 }}>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-main)' }}>{eventInfo.title}</div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>
              {eventInfo.artistName} &bull; {formatDateTimeID(eventInfo.eventDate)} &bull; {eventInfo.location}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          {(order.orderItems || []).map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--border-light)' }}>
              <span>
                {item.ticketCategory.name} ({item.quantity}x)
              </span>
              <strong>{formatIDR(item.subtotal)}</strong>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 900, paddingTop: 6 }}>
            <span>Total Pembayaran ({order.paymentMethod})</span>
            <span style={{ color: 'var(--blue-700)' }}>{formatIDR(order.totalAmount)}</span>
          </div>
        </div>

        {order.status === 'PENDING' && (
          <div style={{ padding: '1.25rem', borderRadius: 14, background: 'var(--blue-50)', border: '1px solid rgba(37, 99, 235, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <CreditCard size={20} color="var(--blue-700)" />
              <strong>Konfirmasi Pembayaran Anda</strong>
            </div>
            <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--text-body)' }}>
              Klik tombol di bawah untuk menyelesaikan pembayaran dan menerbitkan E-Ticket resmi Anda langsung ke database.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmPayment}
              disabled={isPaying}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.85rem 1.5rem', fontWeight: 800 }}
            >
              <ShieldCheck size={18} />
              {isPaying ? 'Memproses Pembayaran...' : 'Konfirmasi & Bayar Sekarang'}
            </button>
          </div>
        )}

        {isPaid && (
          <div style={{ padding: '1.25rem', borderRadius: 14, background: 'var(--success-bg)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--success)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1.05rem' }}>
              <CheckCircle2 size={20} /> Pembayaran Berhasil! E-Ticket Anda sudah diterbitkan.
            </div>
          </div>
        )}
      </div>

      {order.tickets && order.tickets.length > 0 && (
        <div className="concertix-card" style={{ padding: '1.75rem', background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>E-Ticket yang Diterbitkan</h2>
            <Link to="/tickets" className="btn btn-primary btn-sm">
              <Ticket size={15} /> Buka Halaman Tiket Saya
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {order.tickets.map((t) => (
              <div key={t.id} style={{ padding: '1.1rem', borderRadius: 14, border: '1.5px solid var(--border-light)', background: 'var(--bg-card-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--blue-700)' }}>{t.ticket_code}</span>
                  <span className="badge badge-green">{t.status}</span>
                </div>
                <div style={{ fontWeight: 700 }}>{t.category_name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                  Pemegang: {t.holder_name || order.buyer?.name}
                </div>
                <Link to={`/tickets/${t.id}`} className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <QrCode size={14} /> Lihat QR E-Ticket
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default PaymentPage;
