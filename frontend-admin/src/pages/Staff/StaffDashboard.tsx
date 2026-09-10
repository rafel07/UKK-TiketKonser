import { Link } from 'react-router-dom';
import { QrCode, History, ShieldCheck, MapPin, Calendar, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function StaffDashboard() {
  const { user } = useAuth();
  const staffName = user?.name || 'Budi';

  // Data event yang ditugaskan ke petugas ini (Requirement #8)
  const assignedEvent = {
    id: '3',
    slug: 'ammarul-vs-jeka',
    title: 'Ammarul vs Jeka',
    subtitle: 'Combat Showbiz 2026',
    date: '29 August 2026',
    time: '19:00 WIB',
    venue: 'Tennis Indoor Senayan, Jakarta',
    status: 'ONGOING',
    stats: {
      totalTickets: '8.000',
      checkedIn: '5.421',
      remaining: '2.579',
      progressPercent: 67.7,
    },
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Staff Header Chip */}
      <div className="glass-card mb-4" style={{
        padding: '1.5rem 2rem',
        borderRadius: 20,
        background: 'linear-gradient(135deg, rgba(253, 184, 39, 0.12) 0%, rgba(15, 23, 42, 0.85) 100%)',
        border: '1px solid rgba(253, 184, 39, 0.25)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 999, background: 'rgba(253, 184, 39, 0.15)', color: '#FDB827', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
            <ShieldCheck size={14} /> PETUGAS ON DUTY
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, margin: 0 }}>
            Staff: <span style={{ color: '#FDB827' }}>{staffName}</span>
          </h1>
          <p style={{ color: '#94a3b8', margin: '4px 0 0 0', fontSize: '0.92rem' }}>
            ID Petugas: STF-{user?.id || '201'} • Gate A Entry Scanner
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link
            to="/staff/checkin"
            className="btn btn-warning"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.75rem 1.5rem', fontWeight: 700 }}
          >
            <QrCode size={18} /> SCAN TICKET
          </Link>
        </div>
      </div>

      {/* Main Assigned Event Card */}
      <div className="glass-card mb-4" style={{
        padding: '2rem',
        borderRadius: 24,
        background: 'rgba(15, 23, 42, 0.8)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div>
            <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 1.5, color: '#FDB827', fontWeight: 700 }}>
              Event Assigned
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '6px 0 4px 0', color: '#fff' }}>
              {assignedEvent.title}
            </h2>
            <div style={{ display: 'flex', gap: 16, color: '#cbd5e1', fontSize: '0.95rem', flexWrap: 'wrap', marginTop: 8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={16} color="#FDB827" /> {assignedEvent.date}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={16} color="#FDB827" /> {assignedEvent.time}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={16} color="#FDB827" /> {assignedEvent.venue}</span>
            </div>
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 999,
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#10b981',
            fontWeight: 800,
            fontSize: '0.9rem',
            letterSpacing: 1,
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
            STATUS: {assignedEvent.status}
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#94a3b8', marginBottom: 6 }}>
            <span>Progres Kedatangan Penonton</span>
            <strong style={{ color: '#FDB827' }}>{assignedEvent.stats.progressPercent}%</strong>
          </div>
          <div style={{ height: 12, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
            <div style={{
              width: `${assignedEvent.stats.progressPercent}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #FDB827, #10b981)',
              borderRadius: 999,
              transition: 'width 0.5s ease',
            }}></div>
          </div>
        </div>

        {/* Statistics Grid (Requirement #8) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: 28,
        }}>
          <div style={{
            padding: '1.25rem',
            borderRadius: 16,
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 6 }}>Total Tickets</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{assignedEvent.stats.totalTickets}</div>
          </div>

          <div style={{
            padding: '1.25rem',
            borderRadius: 16,
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.85rem', color: '#10b981', marginBottom: 6 }}>Checked In</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{assignedEvent.stats.checkedIn}</div>
          </div>

          <div style={{
            padding: '1.25rem',
            borderRadius: 16,
            background: 'rgba(253, 184, 39, 0.08)',
            border: '1px solid rgba(253, 184, 39, 0.2)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.85rem', color: '#FDB827', marginBottom: 6 }}>Remaining</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#FDB827' }}>{assignedEvent.stats.remaining}</div>
          </div>
        </div>

        {/* Tombol Utama (Requirement #8) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <Link
            to={`/staff/events/${assignedEvent.id}/checkin`}
            className="btn btn-warning"
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 10,
              padding: '1rem',
              fontSize: '1.05rem',
              fontWeight: 800,
              letterSpacing: 0.5,
              borderRadius: 14,
            }}
          >
            <QrCode size={22} /> [ SCAN TICKET ]
          </Link>

          <Link
            to="/staff/checkin/history"
            className="btn btn-secondary"
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 10,
              padding: '1rem',
              fontSize: '1.05rem',
              fontWeight: 700,
              letterSpacing: 0.5,
              borderRadius: 14,
            }}
          >
            <History size={22} /> [ CHECK-IN HISTORY ]
          </Link>
        </div>
      </div>
    </div>
  );
}
