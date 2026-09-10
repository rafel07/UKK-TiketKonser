import { Users, Calendar, Ticket, DollarSign, QrCode, ArrowUpRight, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AdminDashboard() {
  const navigate = useNavigate();

  // Requirements #13 Stats
  const primaryStats = [
    { label: 'Total Users', value: '12.450', icon: Users, color: '#38bdf8' },
    { label: 'Total Events', value: '82', icon: Calendar, color: '#a855f7' },
    { label: 'Tickets Sold', value: '45.821', icon: Ticket, color: '#FDB827' },
    { label: 'Total Revenue', value: 'Rp12.450.000.000', icon: DollarSign, color: '#10b981' },
    { label: 'Total Check-ins', value: '31.220', icon: QrCode, color: '#ec4899' },
  ];

  const recentEvents = [
    { name: 'Ammarul vs Jeka', date: '29 Aug 2026', status: 'Published', statusColor: '#38bdf8' },
    { name: 'LANY Live in Jakarta', date: '12 Oct 2026', status: 'Selling', statusColor: '#10b981' },
    { name: 'Jakarta Music Festival', date: '05 Nov 2026', status: 'Sold Out', statusColor: '#ef4444' },
  ];

  const recentOrders = [
    { id: 'ORD001', customer: 'Nadindra', event: 'Ammarul vs Jeka', amount: 'Rp2.500.000', status: 'Paid' },
    { id: 'ORD002', customer: 'Rafi Nurdin', event: 'LANY Live in Jakarta', amount: 'Rp1.750.000', status: 'Paid' },
    { id: 'ORD003', customer: 'Siti Aminah', event: 'Jakarta Music Festival', amount: 'Rp950.000', status: 'Paid' },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 4px 0' }}>Admin Dashboard</h1>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.95rem' }}>
            Ringkasan performa platform ticketing TixY secara menyeluruh.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/admin/events/create')} className="btn btn-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
            <PlusCircle size={18} /> Create Event
          </button>
        </div>
      </div>

      {/* 1. Primary Metrics (Requirement #13) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: 24 }}>
        {primaryStats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card" style={{ padding: '1.25rem', borderRadius: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, display: 'grid', placeItems: 'center', background: `${color}20`, color }}>
                <Icon size={20} />
              </div>
              <span style={{ color: '#10b981', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 2 }}>
                <ArrowUpRight size={12} /> Live
              </span>
            </div>
            <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{label}</div>
            <div style={{ fontWeight: 800, fontSize: '1.45rem', color: '#fff', marginTop: 4 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Event Overview: Active & Pending Events */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: 24 }}>
        <div className="glass-card" style={{ padding: '1.25rem 1.5rem', borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Active Events</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10b981', marginTop: 4 }}>68</div>
          </div>
          <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>Live Now</span>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem 1.5rem', borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Pending Events</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f97316', marginTop: 4 }}>14</div>
          </div>
          <button onClick={() => navigate('/admin/events/approval')} className="btn btn-secondary" style={{ fontSize: '0.82rem', padding: '6px 12px' }}>
            Review All
          </button>
        </div>
      </div>

      {/* Grid: Recent Events & Recent Orders (Requirement #13) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Recent Events Card */}
        <div className="glass-card" style={{ padding: '1.75rem', borderRadius: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Recent Events</h3>
            <button onClick={() => navigate('/admin/events')} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
              View All
            </button>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            {recentEvents.map((event) => (
              <div
                key={event.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: '#fff' }}>{event.name}</div>
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{event.date}</div>
                </div>
                <span className="badge" style={{ background: `${event.statusColor}20`, color: event.statusColor, fontWeight: 700 }}>
                  {event.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders Card */}
        <div className="glass-card" style={{ padding: '1.75rem', borderRadius: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Recent Orders</h3>
            <button onClick={() => navigate('/admin/orders')} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
              View All
            </button>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            {recentOrders.map((order) => (
              <div
                key={order.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, color: '#FDB827' }}>{order.id}</div>
                  <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>{order.customer} • {order.event}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{order.amount}</div>
                  <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontSize: '0.75rem' }}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
