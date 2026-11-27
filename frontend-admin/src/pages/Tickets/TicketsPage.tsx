import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Calendar,
  MapPin,
  QrCode,
  Search,
  X,
  ChevronRight
} from 'lucide-react';
import './Tickets.css';
import { TicketStore } from '../../services/ticketStore';
import type { ETicket } from '../../services/ticketStore';

export function TicketsPage() {
  const [tickets, setTickets] = useState<ETicket[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'valid' | 'used'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicketForQR, setSelectedTicketForQR] = useState<ETicket | null>(null);

  useEffect(() => {
    const list = TicketStore.getETickets();
    setTickets(list);
  }, []);

  const filteredTickets = tickets.filter((t) => {
    const matchesTab =
      activeTab === 'all' ? true : activeTab === 'valid' ? t.status === 'VALID' : t.status === 'USED';
    const matchesSearch =
      !searchQuery ||
      t.eventTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.ticketCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.holderName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const validCount = tickets.filter((t) => t.status === 'VALID').length;
  const usedCount = tickets.filter((t) => t.status === 'USED').length;

  return (
    <div className="concertix-tickets-page">
      <div className="tickets-container">
        {/* Header Banner */}
        <div className="tickets-header-card concertix-card">
          <div>
            <span className="badge badge-yellow" style={{ marginBottom: 6 }}>
              PORTAL TIKET DIGITAL
            </span>
            <h1 className="header-title">My Tickets (Tiket Saya)</h1>
            <p className="header-subtitle">
              Kelola tiket konser resmi Anda. Tunjukkan QR Code pada gate masuk saat konser dimulai.
            </p>
          </div>

          <div className="header-stats-pill">
            <div className="stat-unit">
              <span className="val">{validCount}</span>
              <span className="lbl">Tiket Aktif</span>
            </div>
            <div className="stat-sep"></div>
            <div className="stat-unit">
              <span className="val">{usedCount}</span>
              <span className="lbl">Sudah Digunakan</span>
            </div>
          </div>
        </div>

        {/* Filters & Tabs Bar */}
        <div className="tickets-controls-bar">
          <div className="tabs-cluster">
            <button
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              Semua Tiket ({tickets.length})
            </button>
            <button
              className={`tab-btn ${activeTab === 'valid' ? 'active' : ''}`}
              onClick={() => setActiveTab('valid')}
            >
              Tiket Aktif ({validCount})
            </button>
            <button
              className={`tab-btn ${activeTab === 'used' ? 'active' : ''}`}
              onClick={() => setActiveTab('used')}
            >
              Riwayat Terpakai ({usedCount})
            </button>
          </div>

          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Cari konser atau kode tiket..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Tickets List */}
        {filteredTickets.length === 0 ? (
          <div className="concertix-card empty-tickets-box">
            <Ticket size={48} color="var(--blue-300)" style={{ margin: '0 auto 1rem' }} />
            <h3>Tidak Ada Tiket Ditemukan</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Anda belum memiliki tiket untuk kategori ini. Jelajahi konser seru lainnya!
            </p>
            <Link to="/events" className="btn btn-primary">
              Jelajahi Konser & Festival &rarr;
            </Link>
          </div>
        ) : (
          <div className="tickets-cards-grid">
            {filteredTickets.map((ticket) => (
              <div key={ticket.id} className="concertix-ticket-card">
                <div className="ticket-poster-side" style={{ backgroundImage: `url(${ticket.posterImage})` }}>
                  <div className="poster-shade"></div>
                  <span className={`status-pill ${ticket.status === 'VALID' ? 'valid' : 'used'}`}>
                    {ticket.status === 'VALID' ? 'TIKET AKTIF' : 'SUDAH DIGUNAKAN'}
                  </span>
                </div>

                <div className="ticket-body-side">
                  <div className="ticket-top-meta">
                    <span className="ticket-code-badge">{ticket.ticketCode}</span>
                    <span className="ticket-category-tag">{ticket.categoryName}</span>
                  </div>

                  <h3 className="ticket-event-name">{ticket.eventTitle}</h3>

                  <div className="ticket-info-lines">
                    <div className="info-line">
                      <Calendar size={14} className="text-blue" />
                      <span>{ticket.eventDate} &bull; {ticket.eventTime}</span>
                    </div>
                    <div className="info-line">
                      <MapPin size={14} className="text-muted" />
                      <span>{ticket.venueName}</span>
                    </div>
                    <div className="info-line">
                      <Ticket size={14} className="text-yellow" />
                      <strong>{ticket.seatOrZone} &bull; {ticket.gateEntrance}</strong>
                    </div>
                  </div>

                  <div className="ticket-holder-strip">
                    <span className="lbl">Pemegang Tiket:</span>
                    <strong>{ticket.holderName}</strong>
                  </div>

                  <div className="ticket-actions-bar">
                    <button
                      className="btn btn-secondary btn-sm quick-qr-btn"
                      onClick={() => setSelectedTicketForQR(ticket)}
                    >
                      <QrCode size={16} /> QR Masuk
                    </button>
                    <Link to={`/tickets/${ticket.id}`} className="btn btn-primary btn-sm view-ticket-btn">
                      E-Ticket Lengkap <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick QR Code Modal */}
        {selectedTicketForQR && (
          <div className="modal-backdrop-qr" onClick={() => setSelectedTicketForQR(null)}>
            <div className="modal-dialog-qr" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close-btn" onClick={() => setSelectedTicketForQR(null)}>
                <X size={20} />
              </button>

              <div className="modal-qr-header">
                <span className="badge badge-yellow">VALIDASI GERBANG KONSER</span>
                <h3>{selectedTicketForQR.eventTitle}</h3>
                <p>{selectedTicketForQR.categoryName} &bull; {selectedTicketForQR.seatOrZone}</p>
              </div>

              <div className="modal-qr-body">
                <div className="qr-container-white">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
                      selectedTicketForQR.qrToken
                    )}`}
                    alt="Ticket QR Code"
                    className="modal-qr-image"
                  />
                </div>
                <div className="modal-token-text">
                  <span>KODE TIKET:</span>
                  <strong>{selectedTicketForQR.ticketCode}</strong>
                </div>
                <p className="modal-scan-notice">
                  Tunjukkan QR Code ini pada petugas gerbang ({selectedTicketForQR.gateEntrance}). Layar HP disarankan pada tingkat kecerahan maksimal.
                </p>
              </div>

              <div className="modal-qr-footer">
                <Link
                  to={`/tickets/${selectedTicketForQR.id}`}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                >
                  Download Pass PDF / Cetak Tiket
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TicketsPage;
