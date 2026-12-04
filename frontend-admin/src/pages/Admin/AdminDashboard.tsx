import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  Ticket,
  DollarSign,
  Mic2,
  Tags,
  CreditCard,
  PlusCircle,
  ArrowUpRight,
  ScrollText,
} from 'lucide-react';
import {
  concertApi,
  formatIDR,
  formatDateTimeID,
  type DashboardStats,
  type EventRecord,
} from '../../services/concertApi';
import { useAuth } from '../../context/AuthContext';
import { AnimatedCounter } from '../../components/Animated/AnimatedCounter';
import { LiveHeartbeat } from '../../components/Animated/LiveHeartbeat';
import './AdminDashboard.css';

export function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [statsData, eventsData, ordersData] = await Promise.all([
          concertApi.getDashboardStats(),
          concertApi.getEvents(),
          concertApi.getAdminOrders(),
        ]);
        setStats(statsData);
        setEvents(eventsData);
        setOrders(ordersData);
      } catch (err) {
        console.error('Failed loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    void loadDashboard();
  }, []);

  const primaryStats = [
    {
      label: 'Total Pendapatan',
      rawValue: Number(stats?.total_revenue ?? 0),
      isCurrency: true,
      icon: DollarSign,
      color: '#10b981',
      note: 'Order PAID dari MySQL',
    },
    {
      label: 'Tiket Terjual',
      rawValue: Number(stats?.total_tickets_sold ?? 0),
      icon: Ticket,
      color: '#d97706',
      note: `${Number(stats?.total_tickets_issued ?? 0)} e-ticket diterbitkan`,
    },
    {
      label: 'Total Artist',
      rawValue: Number(stats?.total_artists ?? 0),
      icon: Mic2,
      color: '#2563eb',
      note: 'Tersimpan di database',
    },
    {
      label: 'Total Event',
      rawValue: Number(stats?.total_events ?? 0),
      icon: Calendar,
      color: '#7c3aed',
      note: `${Number(stats?.total_categories ?? 0)} kategori tiket`,
    },
    {
      label: 'Total Pembeli',
      rawValue: Number(stats?.total_customers ?? 0),
      icon: Users,
      color: '#0284c7',
      note: `${Number(stats?.total_transactions ?? 0)} transaksi lunas`,
    },
  ];

  return (
    <div className="admin-dashboard" style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 1.5rem 5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span className="badge badge-yellow">
              {isSuperadmin ? 'SUPERADMIN PORTAL' : 'ADMIN PORTAL'}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Halo, {user?.name}
            </span>
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
            Dashboard Ringkasan
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '0.95rem' }}>
            Seluruh data di bawah diambil langsung secara real-time dari database MySQL.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/admin/artists')}
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <Mic2 size={17} /> Kelola Artist
          </button>
          <button
            onClick={() => navigate('/admin/events')}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <PlusCircle size={17} /> Kelola Event
          </button>
          {isSuperadmin && (
            <button
              onClick={() => navigate('/admin/logs')}
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <ScrollText size={17} /> System Logs
            </button>
          )}
        </div>
      </div>

      <LiveHeartbeat
        label="SYSTEM ONLINE • MYSQL DATABASE CONNECTED"
        sublabel="Semua perubahan artist, event, kategori tiket, dan transaksi pembeli langsung tersinkronisasi."
      />

      <div className="admin-kpi-grid" style={{ marginTop: 20 }}>
        {primaryStats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="concertix-card kpi-stat-card"
              style={{
                padding: '1.35rem',
                borderLeft: `4px solid ${stat.color}`,
                background: 'var(--bg-card)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  {stat.label}
                </span>
                <div style={{ width: 34, height: 34, flexShrink: 0, borderRadius: 10, background: 'var(--bg-card-muted)', color: stat.color, display: 'grid', placeItems: 'center' }}>
                  <Icon size={17} />
                </div>
              </div>
              <div className="kpi-stat-value">
                {stat.isCurrency ? (
                  <AnimatedCounter value={stat.rawValue} formatter={(v) => formatIDR(v)} />
                ) : (
                  <AnimatedCounter value={stat.rawValue} />
                )}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>{stat.note}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20, marginTop: 24 }}>
        <div className="concertix-card" style={{ padding: '1.5rem', background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Event Terbaru di Database</h3>
            <Link to="/admin/events" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--blue-700)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Kelola <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Memuat event...</p>
          ) : events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              <Calendar size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
              <p style={{ margin: '0 0 12px' }}>Belum ada event di database.</p>
              <Link to="/admin/artists" className="btn btn-secondary btn-sm" style={{ marginRight: 8 }}>
                Tambah Artist
              </Link>
              <Link to="/admin/events" className="btn btn-primary btn-sm">
                Tambah Event
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {events.slice(0, 5).map((ev) => {
                const totalQuota = ev.ticketCategories.reduce((s, c) => s + c.quota, 0);
                const totalSold = ev.ticketCategories.reduce((s, c) => s + c.sold, 0);
                return (
                  <div
                    key={ev.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.85rem 1rem',
                      borderRadius: 12,
                      background: 'var(--bg-card-muted)',
                      border: '1px solid var(--border-light)',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{ev.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {ev.artist?.name} &bull; {ev.location}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span className={`badge ${ev.sale_status === 'OPEN' ? 'badge-green' : 'badge-red'}`}>
                        {ev.sale_status}
                      </span>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {totalSold} / {totalQuota} terjual
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="concertix-card" style={{ padding: '1.5rem', background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Transaksi Pembeli Terbaru</h3>
            <Link to="/admin/tickets" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--blue-700)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Lihat Semua <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Memuat transaksi...</p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              <CreditCard size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
              <p style={{ margin: 0 }}>Belum ada transaksi pemesanan tiket.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {orders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.85rem 1rem',
                    borderRadius: 12,
                    background: 'var(--bg-card-muted)',
                    border: '1px solid var(--border-light)',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, color: 'var(--blue-700)', fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>
                      {ord.order_code}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {ord.buyer_name || ord.user_name} &bull; {formatDateTimeID(ord.created_at)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{formatIDR(ord.total_amount)}</div>
                    <span className={`badge ${ord.status === 'PAID' || ord.status === 'COMPLETED' ? 'badge-green' : ord.status === 'PENDING' ? 'badge-yellow' : 'badge-red'}`}>
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="concertix-card" style={{ padding: '1.5rem', marginTop: 20, background: 'var(--bg-card)' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 800 }}>Alur Cepat Setup Konser</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Link to="/admin/artists" className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: '0.9rem 1rem' }}>
            <Mic2 size={18} /> 1. Tambah Artist
          </Link>
          <Link to="/admin/events" className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: '0.9rem 1rem' }}>
            <Calendar size={18} /> 2. Buat Event Konser
          </Link>
          <Link to="/admin/categories" className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: '0.9rem 1rem' }}>
            <Tags size={18} /> 3. Atur Kategori & Harga Tiket
          </Link>
          <Link to="/admin/tickets" className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: '0.9rem 1rem' }}>
            <Ticket size={18} /> 4. Pantau Tiket & Pesanan
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
