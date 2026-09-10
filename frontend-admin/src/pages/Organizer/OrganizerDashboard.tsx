import { ArrowUpRight, CalendarRange, Ticket, Wallet, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const stats = [
  { label: 'Total Events', value: '24', icon: CalendarRange, trend: '+12%' },
  { label: 'Tickets Sold', value: '12.4K', icon: Ticket, trend: '+18%' },
  { label: 'Total Revenue', value: 'Rp 3.2M', icon: Wallet, trend: '+9%' },
  { label: 'Total Attendees', value: '8.7K', icon: Users, trend: '+15%' },
];

const recentOrders = [
  { id: 'ORD-2001', buyer: 'Nabila', event: 'AMMARUL VS JEKA', amount: 'Rp 2.500.000', status: 'PAID' },
  { id: 'ORD-2002', buyer: 'Raka', event: 'Coldplay Experience', amount: 'Rp 1.250.000', status: 'PENDING' },
  { id: 'ORD-2003', buyer: 'Dina', event: 'Lara Fest 2026', amount: 'Rp 850.000', status: 'PAID' },
];

export function OrganizerDashboard() {
  const navigate = useNavigate();

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <h2>Dashboard Organizer</h2>
          <div style={{ color: '#cbd5e1' }}>Ringkasan kinerja event Anda</div>
        </div>
        <button onClick={() => navigate('/organizer/events/create')} className="btn btn-primary">+ Buat Event Baru</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: 20 }}>
        {stats.map(({ label, value, icon: Icon, trend }) => (
          <div key={label} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ color: '#94a3b8', marginBottom: 8 }}>{label}</div>
              <div style={{ fontSize: 26, fontWeight: 800 }}>{value}</div>
            </div>
            <div style={{ display: 'grid', placeItems: 'center', width: 46, height: 46, borderRadius: 12, background: 'rgba(253,184,39,0.12)', color: '#FDB827' }}>
              <Icon size={20} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#10b981', fontSize: 12, fontWeight: 700 }}>
              <ArrowUpRight size={14} /> {trend}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.25rem' }}>
        <div className="glass-card">
          <h3>Recent Orders</h3>
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            {recentOrders.map((row) => (
              <div key={row.id} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.5fr 1fr 0.8fr', gap: 12, alignItems: 'center', padding: '0.7rem 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <strong>{row.id}</strong>
                <span>{row.buyer}</span>
                <span>{row.event}</span>
                <span className="badge" style={{ background: row.status === 'PAID' ? 'rgba(16,185,129,0.15)' : 'rgba(253,184,39,0.15)', color: row.status === 'PAID' ? '#10b981' : '#FDB827' }}>{row.status}</span>
                <span style={{ textAlign: 'right' }}>{row.amount}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card">
          <h3>Recent Events</h3>
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            {['AMMARUL VS JEKA', 'Coldplay Experience', 'Lara Fest 2026'].map((event, idx) => (
              <div key={event} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{event}</div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>Published • {idx + 1} day ago</div>
                </div>
                <span className="badge" style={{ background: 'rgba(59,130,246,0.14)', color: '#60a5fa' }}>Live</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate('/organizer/events')}
            style={{ width: '100%', marginTop: 12, padding: '0.75rem', borderRadius: 6, border: 'none', background: 'rgba(59,130,246,0.15)', color: '#3b82f6', fontWeight: 600, cursor: 'pointer' }}
          >
            Lihat Semua Event
          </button>
        </div>
      </div>
    </div>
  );
}
