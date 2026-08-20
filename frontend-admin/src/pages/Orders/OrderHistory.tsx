import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './OrderHistory.css';

type Order = {
  id: string;
  eventId: string | number;
  eventTitle: string;
  ticketName: string;
  price: number;
  qty: number;
  total: number;
  createdAt: string;
};

export function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem('gerrtiket_orders');
    if (raw) {
      try { setOrders(JSON.parse(raw)); } catch { setOrders([]); }
    }
  }, []);

  const clearAll = () => {
    localStorage.removeItem('gerrtiket_orders');
    setOrders([]);
  };

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h2>Riwayat Pesanan</h2>
        <div className="orders-actions">
          <Link to="/">Kembali ke Beranda</Link>
          <button className="btn btn-secondary" onClick={clearAll}>Hapus Semua</button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state glass-card">
          <p>Belum ada pesanan. Ayo beli tiket pertama kamu!</p>
          <Link to="/events" className="btn btn-primary">Jelajahi Event</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((o) => (
            <div key={o.id} className="order-card glass-card">
              <div className="order-row">
                <div>
                  <h4>{o.eventTitle}</h4>
                  <p className="muted">{new Date(o.createdAt).toLocaleString()}</p>
                </div>
                <div className="order-meta">
                  <p>{o.ticketName} ×{o.qty}</p>
                  <p className="price">Rp {o.total.toLocaleString()}</p>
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
