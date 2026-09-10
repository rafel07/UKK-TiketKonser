import { Link } from 'react-router-dom';
import { Calendar, MapPin, QrCode } from 'lucide-react';

export function StaffEventList() {
  const assignedEvents = [
    {
      id: '3',
      title: 'Ammarul vs Jeka - Combat Showbiz 2026',
      date: '29 Agustus 2026',
      venue: 'Tennis Indoor Senayan, Jakarta',
      role: 'Check-in Operator (Gate A)',
      status: 'ONGOING',
    },
    {
      id: '1',
      title: 'Raisa: Satu Langkah Lagi Live Concert',
      date: '20 September 2026',
      venue: 'Gelora Bung Karno, Jakarta',
      role: 'Wristband Operator (Gate B)',
      status: 'UPCOMING',
    },
  ];

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="glass-card mb-4" style={{ padding: '2rem', borderRadius: 20 }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 8 }}>
          My Assigned Events
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.92rem', marginBottom: 24 }}>
          Berikut adalah daftar event konser yang secara resmi ditugaskan kepada Anda oleh Administrator.
        </p>

        <div style={{ display: 'grid', gap: 16 }}>
          {assignedEvents.map((event) => (
            <div
              key={event.id}
              className="glass-card"
              style={{
                padding: '1.5rem',
                borderRadius: 16,
                background: 'rgba(15, 23, 42, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span className="badge" style={{
                    background: event.status === 'ONGOING' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(253, 184, 39, 0.15)',
                    color: event.status === 'ONGOING' ? '#10b981' : '#FDB827',
                    fontWeight: 700,
                  }}>
                    {event.status}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#38bdf8' }}>Tugas: {event.role}</span>
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 6px 0' }}>{event.title}</h3>
                <div style={{ display: 'flex', gap: 16, color: '#94a3b8', fontSize: '0.88rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={14} /> {event.date}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {event.venue}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <Link
                  to={`/staff/events/${event.id}/checkin`}
                  className="btn btn-warning"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
                >
                  <QrCode size={16} /> Buka Scanner
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
