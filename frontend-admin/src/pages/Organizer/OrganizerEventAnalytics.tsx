import { useParams, useNavigate } from 'react-router-dom';
import { BarChart3, TrendingUp, Users, DollarSign, Ticket, ArrowLeft } from 'lucide-react';

export function OrganizerEventAnalytics() {
  const { eventId: _ } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  const stats = [
    { label: 'Total Revenue', value: 'Rp 2.25M', icon: DollarSign, color: '#10b981' },
    { label: 'Tiket Terjual', value: '450', icon: Ticket, color: '#3b82f6' },
    { label: 'Total Pembeli', value: '420', icon: Users, color: '#a855f7' },
    { label: 'Tingkat Jual', value: '90%', icon: TrendingUp, color: '#f97316' },
  ];

  const dailySales = [
    { date: '1 Ags', sales: 45, revenue: 225000000 },
    { date: '5 Ags', sales: 78, revenue: 390000000 },
    { date: '10 Ags', sales: 120, revenue: 600000000 },
    { date: '15 Ags', sales: 95, revenue: 475000000 },
    { date: '20 Ags', sales: 112, revenue: 560000000 },
  ];

  const ticketTypes = [
    { type: 'VIP Ring Side', sold: 98, total: 100, percentage: 98 },
    { type: 'Tribune A', sold: 245, total: 300, percentage: 82 },
    { type: 'Bleachers', sold: 107, total: 200, percentage: 54 },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate('/organizer/events')} style={{ border: 'none', background: 'transparent', color: '#3b82f6', cursor: 'pointer', padding: 0 }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 style={{ margin: '0 0 4px' }}>Analitik Event</h2>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: 14 }}>Festival Jazz Night 2026</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: 24 }}>
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, display: 'grid', placeItems: 'center', background: `rgba(${color === '#10b981' ? '16,185,129' : color === '#3b82f6' ? '59,130,246' : color === '#a855f7' ? '168,85,247' : '249,115,22'},0.12)`, color }}>
              <Icon size={20} />
            </div>
            <div>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>{label}</div>
              <div style={{ fontWeight: 800, fontSize: 24 }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: 24 }}>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <BarChart3 size={20} style={{ color: '#3b82f6' }} />
            <h3>Penjualan Harian</h3>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {dailySales.map((day) => (
              <div key={day.date} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 60, color: '#94a3b8', fontSize: 13 }}>{day.date}</div>
                <div style={{ flex: 1, height: 24, background: 'rgba(59,130,246,0.15)', borderRadius: 4, position: 'relative' }}>
                  <div
                    style={{
                      height: '100%',
                      background: 'linear-gradient(90deg, #3b82f6, #06b6d4)',
                      borderRadius: 4,
                      width: `${(day.sales / 120) * 100}%`,
                    }}
                  />
                </div>
                <div style={{ width: 60, textAlign: 'right', color: '#cbd5e1', fontSize: 13 }}>
                  {day.sales} tkt
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Ticket size={20} style={{ color: '#a855f7' }} />
            <h3>Penjualan per Tipe</h3>
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            {ticketTypes.map((ticket) => (
              <div key={ticket.type}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ color: '#cbd5e1' }}>{ticket.type}</span>
                  <span style={{ color: '#a855f7', fontWeight: 600 }}>
                    {ticket.sold} / {ticket.total}
                  </span>
                </div>
                <div style={{ height: 8, background: 'rgba(168,85,247,0.15)', borderRadius: 4, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      background: 'linear-gradient(90deg, #a855f7, #d946ef)',
                      width: `${ticket.percentage}%`,
                    }}
                  />
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{ticket.percentage}% terjual</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ marginBottom: 16 }}>Ringkasan Pendapatan</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>Total Revenue</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#10b981', marginBottom: 16 }}>Rp 2.250.000.000</div>
            <div style={{ display: 'grid', gap: 8, fontSize: 13, color: '#cbd5e1' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Gross Revenue:</span>
                <span>Rp 2.250.000.000</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Platform Fee (10%):</span>
                <span style={{ color: '#ef4444' }}>- Rp 225.000.000</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Payment Gateway (2.5%):</span>
                <span style={{ color: '#ef4444' }}>- Rp 56.250.000</span>
              </div>
              <div style={{ borderTop: '1px solid #334155', paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                <span>Net Earnings:</span>
                <span style={{ color: '#10b981' }}>Rp 1.968.750.000</span>
              </div>
            </div>
          </div>

          <div>
            <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>Info Event</div>
            <div style={{ display: 'grid', gap: 12, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Tanggal Event:</span>
                <span>15 Oktober 2026</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Total Tiket:</span>
                <span>500</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Tiket Terjual:</span>
                <span>450</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Tingkat Konversi:</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>90%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Avg Harga Tiket:</span>
                <span>Rp 5.000.000</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
