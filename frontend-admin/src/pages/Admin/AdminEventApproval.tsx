import { CheckCircle, XCircle, Download, Building2, Calendar, Tag, Clock } from 'lucide-react';
import { useState } from 'react';

interface PendingEvent {
  id: string;
  name: string;
  organizer: string;
  date: string;
  category: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

const mockEvents: PendingEvent[] = [
  {
    id: '1',
    name: 'Festival Jazz Night 2026',
    organizer: 'Jazz Foundation ID',
    date: '2026-10-15',
    category: 'Konser Musik',
    status: 'pending',
    submittedAt: '2026-08-25',
  },
  {
    id: '2',
    name: 'Bali Art & Culture Festival',
    organizer: 'Bali Cultural Center',
    date: '2026-11-01',
    category: 'Festival',
    status: 'pending',
    submittedAt: '2026-08-26',
  },
  {
    id: '3',
    name: 'TechTalk Summit 2026',
    organizer: 'Tech Indonesia',
    date: '2026-09-20',
    category: 'Seminar',
    status: 'approved',
    submittedAt: '2026-08-20',
  },
];

export function AdminEventApproval() {
  const [events, setEvents] = useState<PendingEvent[]>(mockEvents);
  const [selectedTab, setSelectedTab] = useState<'pending' | 'approved' | 'rejected'>('pending');

  const filteredEvents = events.filter((e) => e.status === selectedTab);

  const handleApprove = (id: string) => {
    setEvents(events.map((e) => (e.id === id ? { ...e, status: 'approved' } : e)));
  };

  const handleReject = (id: string) => {
    setEvents(events.map((e) => (e.id === id ? { ...e, status: 'rejected' } : e)));
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h2 style={{ marginBottom: 20 }}>Event Approval Management</h2>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        {(['pending', 'approved', 'rejected'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedTab(tab)}
            style={{
              padding: '0.5rem 1.5rem',
              borderRadius: 8,
              border: 'none',
              background: selectedTab === tab ? '#FDB827' : 'rgba(148,163,184,0.1)',
              color: selectedTab === tab ? '#1e293b' : '#cbd5e1',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {tab} ({events.filter((e) => e.status === tab).length})
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {filteredEvents.map((event) => (
          <div key={event.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20 }}>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: '0 0 8px' }}>{event.name}</h3>
              <div style={{ display: 'grid', gap: 6, fontSize: 14, color: '#94a3b8' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} /> Organizer: {event.organizer}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={14} /> Event Date: {event.date}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Tag size={14} /> Category: {event.category}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14} /> Submitted: {event.submittedAt}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
              {event.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleApprove(event.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: 6,
                      border: 'none',
                      background: 'rgba(16,185,129,0.15)',
                      color: '#10b981',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button
                    onClick={() => handleReject(event.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: 6,
                      border: 'none',
                      background: 'rgba(239,68,68,0.15)',
                      color: '#ef4444',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <XCircle size={16} /> Reject
                  </button>
                  <button
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: 6,
                      border: 'none',
                      background: 'rgba(148,163,184,0.1)',
                      color: '#cbd5e1',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Download size={16} /> Details
                  </button>
                </>
              )}
              {event.status === 'approved' && (
                <span style={{ padding: '0.5rem 1rem', borderRadius: 6, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle size={16} /> Approved
                </span>
              )}
              {event.status === 'rejected' && (
                <span style={{ padding: '0.5rem 1rem', borderRadius: 6, background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <XCircle size={16} /> Rejected
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
