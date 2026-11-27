import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Ticket,
  AlertCircle,
  QrCode,
  Star
} from 'lucide-react';
import './Tickets.css';
import { TicketStore } from '../../services/ticketStore';
import type { ETicket } from '../../services/ticketStore';

export function TicketDetailPage() {
  const { ticketId } = useParams<{ ticketId: string }>();

  // Fetch ticket from TicketStore or fallback to sample
  const ticket: ETicket = useMemo(() => {
    const list = TicketStore.getETickets();
    const found = list.find((t) => t.id === ticketId || t.ticketCode === ticketId);
    return found || list[0];
  }, [ticketId]);

  const [validationResult, setValidationResult] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleVerifyQRWithBackend = async () => {
    setIsValidating(true);
    setValidationResult(null);

    try {
      // 1. Try calling backend QR validation endpoint
      let backendValidated = false;
      try {
        const response = await fetch('http://localhost:3000/api/checkins/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ qr_token: ticket.qrToken }),
        });
        const res = await response.json();
        if (res.success) {
          backendValidated = true;
          setValidationResult({
            valid: true,
            source: 'Backend API Verified (MySQL)',
            message: 'Tiket Terverifikasi Valid oleh Sistem Gate!',
          });
        }
      } catch (err) {
        // Fallback to local TicketStore cryptographic verification
      }

      if (!backendValidated) {
        const localCheck = TicketStore.validateTicketQR(ticket.qrToken);
        setValidationResult({
          valid: localCheck.valid,
          source: 'Concertix Cryptographic Check',
          message: localCheck.message,
        });
      }
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="concertix-ticket-detail-page">
      <div className="ticket-detail-container">
        {/* Top Actions Bar (No Print) */}
        <div className="ticket-top-nav no-print">
          <Link to="/tickets" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} /> Kembali ke My Tickets
          </Link>

          <div className="print-share-actions">
            <button className="btn btn-secondary btn-sm" onClick={handleVerifyQRWithBackend} disabled={isValidating}>
              <QrCode size={16} /> {isValidating ? 'Memvalidasi...' : 'Uji Validasi Gate'}
            </button>
            <button className="btn btn-primary btn-sm" onClick={handlePrint}>
              <Printer size={16} /> Cetak / Download PDF
            </button>
          </div>
        </div>

        {/* Validation Banner if tested */}
        {validationResult && (
          <div className={`validation-alert-banner no-print ${validationResult.valid ? 'success' : 'failed'}`}>
            {validationResult.valid ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <div>
              <strong>{validationResult.message}</strong>
              <span className="source-lbl"> &bull; {validationResult.source}</span>
            </div>
          </div>
        )}

        {/* Concertix Digital E-Ticket Pass (Printable Pass) */}
        <div className="concertix-ticket-pass ticket-pass">
          {/* Perforation Cutouts */}
          <div className="ticket-notch-left"></div>
          <div className="ticket-notch-right"></div>

          {/* Ticket Header Banner */}
          <div className="pass-header" style={{ backgroundImage: `url(${ticket.posterImage})` }}>
            <div className="pass-header-overlay"></div>
            <div className="pass-header-content">
              <div className="pass-brand-row">
                <div className="pass-brand">
                  <Star size={14} fill="currentColor" className="brand-star" />
                  <strong>CONCERTIX CONCERT PASS</strong>
                </div>
                <span className={`pass-status-pill ${ticket.status === 'VALID' ? 'valid' : 'used'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {ticket.status === 'VALID' ? <><CheckCircle2 size={13} /> TIKET RESMI VALID</> : 'SUDAH DIGUNAKAN'}
                </span>
              </div>

              <h1 className="pass-event-title">{ticket.eventTitle}</h1>

              <div className="pass-category-pill">
                <Ticket size={16} /> {ticket.categoryName} &bull; {ticket.seatOrZone}
              </div>
            </div>
          </div>

          {/* Ticket Middle Info Grid */}
          <div className="pass-body">
            <div className="pass-info-grid">
              <div className="pass-cell">
                <span className="cell-label">TANGGAL KONSER</span>
                <strong className="cell-value">{ticket.eventDate}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">WAKTU & GATE BUKA</span>
                <strong className="cell-value">{ticket.eventTime}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">LOKASI & VENUE</span>
                <strong className="cell-value">{ticket.venueName}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">PINTU MASUK (GATE)</span>
                <strong className="cell-value text-blue">{ticket.gateEntrance}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">PEMEGANG TIKET</span>
                <strong className="cell-value">{ticket.holderName}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">NOMOR IDENTITAS (NIK/PASPOR)</span>
                <strong className="cell-value">{ticket.holderIdNumber}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">KODE PESANAN (ORDER ID)</span>
                <strong className="cell-value font-mono">{ticket.orderCode}</strong>
              </div>

              <div className="pass-cell">
                <span className="cell-label">STATUS PEMBAYARAN</span>
                <strong className="cell-value text-green">LUNAS &bull; MIDTRANS VERIFIED</strong>
              </div>
            </div>

            {/* Perforation Line */}
            <div className="ticket-perforation"></div>

            {/* Ticket QR Code & Barcode Verification Footer */}
            <div className="pass-verification-footer">
              <div className="qr-box-pass">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    ticket.qrToken
                  )}`}
                  alt="QR Code"
                  className="pass-qr-img"
                />
                <span className="qr-scan-label">SCAN FOR GATE ENTRY</span>
              </div>

              <div className="barcode-box-pass">
                <div className="ticket-code-display">
                  <span className="code-lbl">KODE TIKET RESMI:</span>
                  <h2 className="code-number">{ticket.ticketCode}</h2>
                </div>

                {/* Simulated Barcode */}
                <div className="simulated-barcode">
                  <div className="barcode-bars"></div>
                  <span className="barcode-text">{ticket.qrToken.split(':')[2] || 'ARTX889214798'}</span>
                </div>

                <div className="verification-notes">
                  <p>
                    <ShieldCheck size={14} color="#10b981" /> E-Ticket ini sah diterbitkan oleh sistem Concertix. Tunjukkan QR Code pada layar HP atau cetak di kertas A4 saat verifikasi di gerbang masuk konser.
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
