import { Edit2, Trash2, Eye, BarChart3 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Event {
  id: string;
  name: string;
  date: string;
  venue: string;
  ticketsSold: number;
  totalTickets: number;
  revenue: number;
  status: 'active' | 'ended' | 'draft';
}

const mockEvents: Event[] = [
  {
    id: '1',
    name: 'Festival Jazz Night 2026',
    date: '2026-10-15',
    venue: 'Jakarta Convention Center',
    ticketsSold: 450,
    totalTickets: 500,
    revenue: 2250000000,
    status: 'active',
  },
  {
    id: '2',
    name: 'Electronic Music Festival',
    date: '2026-09-20',
    venue: 'Jakarta Beach',
    ticketsSold: 320,
    totalTickets: 400,
    revenue: 1280000000,
    status: 'active',
  },
  {
    id: '3',
    name: 'Workshop Produksi Musik',
    date: '2026-08-15',
    venue: 'Studio Recording A',
    ticketsSold: 45,
    totalTickets: 50,
    revenue: 22500000,
    status: 'ended',
  },
];

export function OrganizerEventList() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'ended' | 'draft'>('all');

  const filteredEvents = events.filter((e) => selectedStatus === 'all' || e.status === selectedStatus);

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus event ini?')) {
      setEvents(events.filter((e) => e.id !== id));
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2>Event Saya</h2>
        <button
          onClick={() => navigate('/organizer/events/create')}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          + Buat Event Baru
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        {(['all', 'active', 'ended', 'draft'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setSelectedStatus(status)}
            style={{
              padding: '0.5rem 1.5rem',
              borderRadius: 8,
              border: 'none',
              background: selectedStatus === status ? '#FDB827' : 'rgba(148,163,184,0.1)',
              color: selectedStatus === status ? '#1e293b' : '#cbd5e1',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {status === 'all' ? 'Semua' : status === 'active' ? 'Aktif' : status === 'ended' ? 'Berakhir' : 'Draft'} ({events.filter((e) => selectedStatus === 'all' || e.status === selectedStatus).length})
          </button>
        ))}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #334155' }}>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Event</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Tanggal</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Tiket Terjual</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Revenue</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Status</th>
              <th style={{ padding: 12, textAlign: 'center', color: '#94a3b8', fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.map((event) => (
              <tr key={event.id} style={{ borderBottom: '1px solid #334155' }}>
                <td style={{ padding: 12, color: '#e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{event.name}</div>
                    <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>{event.venue}</div>
                  </div>
                </td>
                <td style={{ padding: 12, color: '#cbd5e1' }}>{new Date(event.date).toLocaleDateString('id-ID')}</td>
                <td style={{ padding: 12, color: '#cbd5e1' }}>
                  {event.ticketsSold} / {event.totalTickets}
                </td>
                <td style={{ padding: 12, color: '#10b981', fontWeight: 600 }}>{formatCurrency(event.revenue)}</td>
                <td style={{ padding: 12 }}>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: 4,
                      background:
                        event.status === 'active'
                          ? 'rgba(16,185,129,0.15)'
                          : event.status === 'ended'
                            ? 'rgba(107,114,128,0.15)'
                            : 'rgba(249,115,22,0.15)',
                      color: event.status === 'active' ? '#10b981' : event.status === 'ended' ? '#9ca3af' : '#f97316',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {event.status === 'active' ? 'Aktif' : event.status === 'ended' ? 'Berakhir' : 'Draft'}
                  </span>
                </td>
                <td style={{ padding: 12, textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                    <button
                      onClick={() => navigate(`/organizer/events/${event.id}/view`)}
                      style={{ padding: '0.5rem', border: 'none', background: 'transparent', color: '#3b82f6', cursor: 'pointer' }}
                      title="Lihat detail"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => navigate(`/organizer/events/${event.id}/edit`)}
                      style={{ padding: '0.5rem', border: 'none', background: 'transparent', color: '#f97316', cursor: 'pointer' }}
                      title="Edit event"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => navigate(`/organizer/events/${event.id}/analytics`)}
                      style={{ padding: '0.5rem', border: 'none', background: 'transparent', color: '#a855f7', cursor: 'pointer' }}
                      title="Lihat analitik"
                    >
                      <BarChart3 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(event.id)}
                      style={{ padding: '0.5rem', border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}
                      title="Hapus event"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredEvents.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
          <p style={{ marginBottom: 16 }}>Tidak ada event untuk status ini.</p>
          <button onClick={() => navigate('/organizer/events/create')} className="btn btn-primary">
            Buat Event Pertama Anda
          </button>
        </div>
      )}
    </div>
  );
}
