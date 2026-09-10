import { useParams } from 'react-router-dom';

const SAMPLE_TICKETS: Record<string, any> = {
  'TIX-1001': {
    id: 'TIX-1001',
    eventName: 'AMMARUL VS JEKA',
    ticketType: 'VIP',
    holderName: 'Rafi Nurdin',
    date: '2026-08-29',
    time: '19:00 WIB',
    venue: 'Tennis Indoor Senayan, Jakarta',
    orderId: 'ORD-2026001',
    status: 'VALID',
    qrToken: 'TIXY_TOKEN_8F51A7EB7D9A',
  },
  'TIX-1002': {
    id: 'TIX-1002',
    eventName: 'Lara Fest 2026',
    ticketType: 'Festival',
    holderName: 'Rafi Nurdin',
    date: '2026-09-03',
    time: '15:00 WIB',
    venue: 'Surabaya Sport Hall',
    orderId: 'ORD-2025007',
    status: 'USED',
    qrToken: 'TIXY_TOKEN_93BD1F3A5C2E',
  },
};

export function TicketDetailPage() {
  const { ticketId } = useParams();
  const ticket = SAMPLE_TICKETS[ticketId || 'TIX-1001'] || SAMPLE_TICKETS['TIX-1001'];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>TixY</div>
            <div style={{ color: '#cbd5e1' }}>Digital E-Ticket</div>
          </div>
          <span className="badge" style={{ background: ticket.status === 'VALID' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.14)', color: ticket.status === 'VALID' ? '#10b981' : '#ef4444' }}>{ticket.status}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 20, marginTop: 20 }}>
          <div>
            <img src="https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=800&auto=format&fit=crop" alt={ticket.eventName} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 18 }} />
            <div style={{ marginTop: 18 }}>
              <h3>{ticket.eventName}</h3>
              <div style={{ color: '#cbd5e1', marginTop: 6 }}>{ticket.ticketType} • {ticket.holderName}</div>
              <div style={{ display: 'grid', gap: 6, marginTop: 12 }}>
                <div><strong>Tanggal:</strong> {ticket.date}</div>
                <div><strong>Waktu:</strong> {ticket.time}</div>
                <div><strong>Venue:</strong> {ticket.venue}</div>
                <div><strong>Ticket ID:</strong> {ticket.id}</div>
                <div><strong>Order ID:</strong> {ticket.orderId}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', placeItems: 'center', gap: 12 }}>
            <div style={{ background: '#fff', padding: 18, borderRadius: 16 }}>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(ticket.qrToken)}`}
                alt="QR Code"
                style={{ width: 180, height: 180, display: 'block' }}
              />
            </div>
            <div style={{ textAlign: 'center', color: '#cbd5e1' }}>Unique Verification Token</div>
            <div style={{ fontWeight: 700, fontSize: 12, letterSpacing: 1 }}>{ticket.qrToken}</div>
            <button className="btn btn-primary" style={{ width: '100%' }}>Download E-Ticket</button>
          </div>
        </div>
      </div>
    </div>
  );
}
