import { Link } from 'react-router-dom';

const SAMPLE_TICKETS = [
  { id: 'TIX-1001', eventName: 'AMMARUL VS JEKA', ticketType: 'VIP', seat: 'A-12', status: 'VALID', qr: 'TIXY-QR-1001', orderId: 'ORD-2026001', date: '2026-08-29', venue: 'Tennis Indoor Senayan' },
  { id: 'TIX-1002', eventName: 'Lara Fest 2026', ticketType: 'Festival', seat: 'Open Area', status: 'USED', qr: 'TIXY-QR-1002', orderId: 'ORD-2025007', date: '2026-09-03', venue: 'Surabaya Sport Hall' },
  { id: 'TIX-1003', eventName: 'Coldplay Experience', ticketType: 'Tribune A', seat: 'B-04', status: 'VALID', qr: 'TIXY-QR-1003', orderId: 'ORD-2026010', date: '2026-11-15', venue: 'Gelora Bung Karno' },
];

export function TicketsPage() {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h2 style={{ marginBottom: 24 }}>My Tickets</h2>

      <div style={{ display: 'grid', gap: 16 }}>
        {SAMPLE_TICKETS.map((ticket) => (
          <div key={ticket.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 22 }}>{ticket.eventName}</div>
              <div style={{ color: '#cbd5e1', marginTop: 6 }}>{ticket.ticketType} • {ticket.seat}</div>
              <div style={{ color: '#94a3b8', marginTop: 6 }}>{ticket.date} • {ticket.venue}</div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: ticket.status === 'VALID' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.14)', color: ticket.status === 'VALID' ? '#10b981' : '#ef4444' }}>{ticket.status}</span>
              <Link to={`/tickets/${ticket.id}`} className="btn btn-primary">Lihat Ticket</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
