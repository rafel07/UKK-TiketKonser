import { useEffect, useState } from 'react';

const SAMPLE_NOTIFICATIONS = [
  { id: 1, title: 'Pembayaran berhasil', message: 'Order #ORD-2026001 sudah dibayar dan tiket Anda siap digunakan.', type: 'success', read: false, createdAt: '2026-08-31T08:00:00Z' },
  { id: 2, title: 'Ticket kamu sudah tersedia', message: 'Silakan cek e-ticket Anda di halaman My Tickets.', type: 'info', read: false, createdAt: '2026-08-31T10:15:00Z' },
  { id: 3, title: 'Event tinggal 3 hari lagi', message: 'AMMARUL VS JEKA akan dimulai dalam 3 hari.', type: 'warning', read: true, createdAt: '2026-08-30T12:00:00Z' },
  { id: 4, title: 'Ticket Festival hampir sold out', message: 'Stok tiket Festival tersisa 12 kursi.', type: 'warning', read: false, createdAt: '2026-08-29T09:00:00Z' },
];

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tixy_notifications');
    if (saved) {
      try { setNotifications(JSON.parse(saved)); } catch { setNotifications(SAMPLE_NOTIFICATIONS); }
    } else {
      setNotifications(SAMPLE_NOTIFICATIONS);
      localStorage.setItem('tixy_notifications', JSON.stringify(SAMPLE_NOTIFICATIONS));
    }
  }, []);

  const markAsRead = (id: number) => {
    const next = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(next);
    localStorage.setItem('tixy_notifications', JSON.stringify(next));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Notifikasi</h2>
        <span className="badge" style={{ background: 'rgba(253,184,39,0.15)', color: '#FDB827' }}>{unreadCount} belum dibaca</span>
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        {notifications.map((item) => (
          <div key={item.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{item.title}</div>
              <div style={{ color: '#cbd5e1' }}>{item.message}</div>
              <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>{new Date(item.createdAt).toLocaleString('id-ID')}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {!item.read && <span className="badge" style={{ background: '#1d4ed8', color: '#fff' }}>Baru</span>}
              {!item.read && (
                <button className="btn btn-secondary" onClick={() => markAsRead(item.id)}>Tandai dibaca</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
