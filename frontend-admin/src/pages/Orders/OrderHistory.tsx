import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, CreditCard, CheckCircle2 } from 'lucide-react';
import { concertApi, formatDateTimeID, formatIDR } from '../../services/concertApi';

export function OrderHistory() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    concertApi
      .getMyOrders()
      .then((list) => setOrders(list))
      .catch((err) => console.error('Failed to load orders:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
      <div className="concertix-card" style={{ padding: '1.75rem 2rem', marginBottom: '2rem', background: 'var(--bg-card)' }}>
        <span className="badge badge-yellow" style={{ marginBottom: 6 }}>RIWAYAT PEMESANAN</span>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, margin: '0 0 6px 0', color: 'var(--text-main)' }}>
          Riwayat Transaksi & Pesanan
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.95rem' }}>
          Pantau status pembayaran, kode transaksi, dan rincian e-ticket konser Anda.
        </p>
      </div>

      {loading ? (
        <div className="concertix-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Memuat riwayat pesanan...
        </div>
      ) : orders.length === 0 ? (
        <div className="concertix-card" style={{ padding: '3.5rem 2rem', textAlign: 'center', background: 'var(--bg-card)' }}>
          <CreditCard size={48} color="var(--blue-400)" style={{ margin: '0 auto 1rem' }} />
          <h3>Belum Ada Riwayat Pesanan</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Pilih konser di halaman Home untuk melakukan pemesanan tiket pertama Anda.
          </p>
          <Link to="/home" className="btn btn-primary">
            Ke Halaman Home &rarr;
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((order) => {
            const firstItem = order.items?.[0];
            const isPaid = order.status === 'PAID' || order.status === 'COMPLETED';
            return (
              <div
                key={order.id}
                className="concertix-card"
                style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '4px solid var(--blue-700)', background: 'var(--bg-card)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--blue-700)', fontSize: '1.05rem' }}>
                      {order.orderCode}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      &bull; {formatDateTimeID(order.createdAt)}
                    </span>
                  </div>

                  <span
                    className={`badge ${isPaid ? 'badge-green' : order.status === 'PENDING' ? 'badge-yellow' : 'badge-red'}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    {isPaid ? (
                      <>
                        <CheckCircle2 size={13} /> Pembayaran Lunas
                      </>
                    ) : (
                      order.status
                    )}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text-main)' }}>
                      {firstItem?.event_title || 'Pesanan Tiket'}
                    </h3>
                    {firstItem && (
                      <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        {formatDateTimeID(firstItem.event_date)} &bull; {firstItem.location}
                      </p>
                    )}
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-body)' }}>
                      Tiket: {(order.items || []).map((i: any) => `${i.category_name} (${i.quantity}x)`).join(', ')}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                      Total Pembayaran
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--blue-700)' }}>
                      {formatIDR(order.totalAmount)}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' }}>
                      <Link to={`/payment/${order.orderCode}`} className="btn btn-secondary btn-sm">
                        {isPaid ? 'Detail Pesanan' : 'Bayar Sekarang'}
                      </Link>
                      {isPaid && (
                        <Link to="/tickets" className="btn btn-primary btn-sm">
                          <Ticket size={14} /> Lihat E-Ticket
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default OrderHistory;
