import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, CreditCard, CheckCircle2 } from 'lucide-react';
import { TicketStore } from '../../services/ticketStore';
import type { OrderRecord } from '../../services/ticketStore';
import { formatIDR } from '../../services/eventData';

export function OrderHistory() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  useEffect(() => {
    setOrders(TicketStore.getOrders());
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
      <div className="concertix-card" style={{ padding: '1.75rem 2rem', marginBottom: '2rem' }}>
        <span className="badge badge-yellow" style={{ marginBottom: 6 }}>RIWAYAT PEMESANAN</span>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, margin: '0 0 6px 0', color: 'var(--text-main)' }}>
          Riwayat Transaksi & Pesanan
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.95rem' }}>
          Pantau status pembayaran, kode transaksi, dan rincian e-ticket konser Anda.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="concertix-card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
          <CreditCard size={48} color="var(--blue-400)" style={{ margin: '0 auto 1rem' }} />
          <h3>Belum Ada Riwayat Pesanan</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Ayo jelajahi konser musik dan festival spektakuler di Concertix!
          </p>
          <Link to="/events" className="btn btn-primary">
            Jelajahi Konser &rarr;
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((order) => (
            <div
              key={order.id}
              className="concertix-card"
              style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '4px solid var(--blue-700)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--blue-700)', fontSize: '1.05rem' }}>
                    {order.orderCode}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    &bull; {new Date(order.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                  </span>
                </div>

                <span className={`badge ${order.paymentStatus === 'VERIFIED' ? 'badge-green' : 'badge-yellow'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {order.paymentStatus === 'VERIFIED' ? <><CheckCircle2 size={13} /> Pembayaran Lunas</> : 'Menunggu Pembayaran'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text-main)' }}>
                    {order.eventTitle}
                  </h3>
                  <p style={{ margin: '0 0 4px 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {order.eventDate} &bull; {order.venueName}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-body)' }}>
                    Tiket: {order.items.map(i => `${i.categoryName} (${i.quantity}x)`).join(', ')}
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Pembayaran</div>
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--blue-700)' }}>
                    {formatIDR(order.totalAmount)}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <Link to={`/payment/${order.orderCode}`} className="btn btn-secondary btn-sm">
                      Detail Pembayaran
                    </Link>
                    {order.paymentStatus === 'VERIFIED' && (
                      <Link to="/tickets" className="btn btn-primary btn-sm">
                        <Ticket size={14} /> Lihat E-Ticket
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrderHistory;
