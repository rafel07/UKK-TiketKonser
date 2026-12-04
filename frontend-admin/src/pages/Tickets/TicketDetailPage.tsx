import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Printer, ShieldCheck, CheckCircle2, Ticket, AlertCircle, Star } from 'lucide-react';
import './Tickets.css';
import { concertApi, extractErrorMessage, formatDateTimeID, formatIDR, type TicketRecord } from '../../services/concertApi';

export function TicketDetailPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<TicketRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!ticketId) return;
    concertApi
      .getTicketById(ticketId)
      .then((data) => setTicket(data))
      .catch((err) => setErrorMsg(extractErrorMessage(err, 'Tiket tidak ditemukan')))
      .finally(() => setLoading(false));
  }, [ticketId]);

  if (loading) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Memuat detail e-ticket...
      </div>
    );
  }

  if (!ticket) {
    return (
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="concertix-card" style={{ padding: '3rem', background: 'var(--bg-card)' }}>
          <AlertCircle size={44} color="var(--danger)" style={{ margin: '0 auto 12px' }} />
          <h2>{errorMsg || 'Tiket tidak ditemukan'}</h2>
          <Link to="/tickets" className="btn btn-primary" style={{ marginTop: 12 }}>
            Kembali ke Tiket Saya
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="concertix-ticket-detail-page">
      <div className="ticket-detail-container">
        <div className="ticket-top-nav no-print">
          <Link to="/tickets" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} /> Kembali ke Tiket Saya
          </Link>

          <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
            <Printer size={16} /> Cetak / Simpan PDF
          </button>
        </div>

        <div className="concertix-ticket-pass ticket-pass">
          <div className="ticket-notch-left" />
          <div className="ticket-notch-right" />

          <div
            className="pass-header"
            style={{
              backgroundImage: `url(${ticket.poster_image || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop'})`,
            }}
          >
            <div className="pass-header-overlay" />
            <div className="pass-header-content">
              <div className="pass-brand-row">
                <div className="pass-brand">
                  <Star size={14} fill="currentColor" className="brand-star" />
                  <strong>CONCERTIX E-TICKET</strong>
                </div>
                <span className={`pass-status-pill ${ticket.status === 'VALID' ? 'valid' : 'used'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={13} /> {ticket.status}
                </span>
              </div>

              <h1 className="pass-event-title">{ticket.event_title}</h1>

              <div className="pass-category-pill">
                <Ticket size={16} /> {ticket.category_name} &bull; {formatIDR(ticket.price)}
              </div>
            </div>
          </div>

          <div className="pass-body">
            <div className="pass-info-grid">
              <div className="pass-cell">
                <span className="cell-label">ARTIST</span>
                <strong className="cell-value">{ticket.artist_name}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">TANGGAL & WAKTU</span>
                <strong className="cell-value">{formatDateTimeID(ticket.event_date)}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">LOKASI VENUE</span>
                <strong className="cell-value">{ticket.venue_name}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">KATEGORI TIKET</span>
                <strong className="cell-value text-blue">{ticket.category_name}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">PEMEGANG TIKET</span>
                <strong className="cell-value">{ticket.holder_name || ticket.user_name}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">KODE PESANAN</span>
                <strong className="cell-value font-mono">{ticket.order_code}</strong>
              </div>
            </div>

            <div className="ticket-perforation" />

            <div className="pass-verification-footer">
              <div className="qr-box-pass">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(ticket.qr_token)}`}
                  alt="QR Code"
                  className="pass-qr-img"
                />
                <span className="qr-scan-label">SCAN AT GATE</span>
              </div>

              <div className="barcode-box-pass">
                <div className="ticket-code-display">
                  <span className="code-lbl">KODE TIKET RESMI:</span>
                  <h2 className="code-number">{ticket.ticket_code}</h2>
                </div>

                <div className="verification-notes">
                  <p>
                    <ShieldCheck size={14} color="#10b981" /> E-Ticket ini sah diterbitkan oleh sistem database Concertix dan siap digunakan saat acara berlangsung.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TicketDetailPage;
