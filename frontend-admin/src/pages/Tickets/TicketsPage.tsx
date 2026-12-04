import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, QrCode, Search, ChevronRight } from 'lucide-react';
import './Tickets.css';
import { concertApi, formatDateTimeID, formatIDR, type TicketRecord } from '../../services/concertApi';

export function TicketsPage() {
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'valid' | 'used'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    concertApi
      .getMyTickets()
      .then((list) => setTickets(list))
      .catch((err) => console.error('Failed loading tickets:', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredTickets = tickets.filter((t) => {
    const matchesTab =
      activeTab === 'all' ? true : activeTab === 'valid' ? t.status === 'VALID' : t.status === 'USED';
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (t.event_title || '').toLowerCase().includes(q) ||
      t.ticket_code.toLowerCase().includes(q) ||
      (t.holder_name || '').toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const validCount = tickets.filter((t) => t.status === 'VALID').length;
  const usedCount = tickets.filter((t) => t.status === 'USED').length;

  return (
    <div className="concertix-tickets-page">
      <div className="tickets-container">
        <div className="tickets-header-card concertix-card">
          <div>
            <span className="badge badge-yellow" style={{ marginBottom: 6 }}>
              PORTAL TIKET DIGITAL
            </span>
            <h1 className="header-title">Tiket Saya</h1>
            <p className="header-subtitle">
              Kelola e-ticket konser resmi milik Anda langsung dari database.
            </p>
          </div>

          <div className="header-stats-pill">
            <div className="stat-unit">
              <span className="val">{validCount}</span>
              <span className="lbl">Tiket Aktif</span>
            </div>
            <div className="stat-sep" />
            <div className="stat-unit">
              <span className="val">{usedCount}</span>
              <span className="lbl">Terpakai</span>
            </div>
          </div>
        </div>

        <div className="tickets-controls-bar">
          <div className="tabs-cluster">
            <button className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>
              Semua Tiket ({tickets.length})
            </button>
            <button className={`tab-btn ${activeTab === 'valid' ? 'active' : ''}`} onClick={() => setActiveTab('valid')}>
              Aktif ({validCount})
            </button>
            <button className={`tab-btn ${activeTab === 'used' ? 'active' : ''}`} onClick={() => setActiveTab('used')}>
              Terpakai ({usedCount})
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

        {loading ? (
          <div className="concertix-card empty-tickets-box">
            <p style={{ color: 'var(--text-muted)' }}>Memuat e-ticket Anda...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="concertix-card empty-tickets-box">
            <Ticket size={48} color="var(--blue-300)" style={{ margin: '0 auto 1rem' }} />
            <h3>Belum Ada Tiket</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Pilih konser di halaman Home dan selesaikan pemesanan untuk mendapatkan E-Ticket.
            </p>
            <Link to="/home" className="btn btn-primary">
              Ke Halaman Home &rarr;
            </Link>
          </div>
        ) : (
          <div className="tickets-cards-grid">
            {filteredTickets.map((ticket) => (
              <div key={ticket.id} className="concertix-ticket-card">
                <div
                  className="ticket-poster-side"
                  style={{
                    backgroundImage: `url(${ticket.poster_image || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=600&auto=format&fit=crop'})`,
                  }}
                >
                  <div className="poster-shade" />
                  <span className={`status-pill ${ticket.status === 'VALID' ? 'valid' : 'used'}`}>
                    {ticket.status === 'VALID' ? 'TIKET AKTIF' : ticket.status}
                  </span>
                </div>

                <div className="ticket-body-side">
                  <div className="ticket-top-meta">
                    <span className="ticket-code-badge">{ticket.ticket_code}</span>
                    <span className="ticket-category-tag">{ticket.category_name}</span>
                  </div>

                  <h3 className="ticket-event-name">{ticket.event_title}</h3>

                  <div className="ticket-info-lines">
                    <div className="info-line">
                      <Calendar size={14} className="text-blue" />
                      <span>{formatDateTimeID(ticket.event_date)}</span>
                    </div>
                    <div className="info-line">
                      <MapPin size={14} className="text-muted" />
                      <span>{ticket.venue_name}</span>
                    </div>
                    <div className="info-line">
                      <Ticket size={14} className="text-yellow" />
                      <strong>{formatIDR(ticket.price)} &bull; {ticket.artist_name}</strong>
                    </div>
                  </div>

                  <div className="ticket-holder-strip">
                    <span className="lbl">Pemegang Tiket:</span>
                    <strong>{ticket.holder_name || '-'}</strong>
                  </div>

                  <div className="ticket-actions-bar">
                    <Link to={`/tickets/${ticket.id}`} className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <QrCode size={16} /> Buka E-Ticket & QR <ChevronRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TicketsPage;
