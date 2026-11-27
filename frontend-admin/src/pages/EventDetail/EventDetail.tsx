import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Heart,
  Ticket,
  ExternalLink,
  Plus,
  Minus,
  Flame
} from 'lucide-react';
import './EventDetail.css';
import { INITIAL_EVENTS, formatIDR } from '../../services/eventData';
import type { EventItem } from '../../services/eventData';
import { useAuth } from '../../context/AuthContext';
import { UI_LABELS } from '../../theme/tokens';
import { StatusBadge, getSlotBadgeInfo } from '../../components/shared/StatusBadge';
import { AuthGateModal } from '../../components/shared/AuthGateModal';
import {
  savePurchaseIntent,
  loadPurchaseIntent,
  clearPurchaseIntent,
} from '../../utils/purchaseIntent';
import api from '../../services/api';

export function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Find event or fallback to first event
  const event: EventItem = useMemo(() => {
    const found = INITIAL_EVENTS.find((e) => e.id === id);
    return found || INITIAL_EVENTS[0];
  }, [id]);

  const [activeTab, setActiveTab] = useState<'desc' | 'lineup' | 'venue' | 'terms'>('desc');
  const [selectedCounts, setSelectedCounts] = useState<Record<number, number>>({
    [event.ticketCategories[1]?.id || event.ticketCategories[0].id]: 1,
  });
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const [liveQuotas, setLiveQuotas] = useState<Record<number, { quota: number; sold: number }>>({});
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [roleBlocked, setRoleBlocked] = useState(false);
  const [highlightedCatId, setHighlightedCatId] = useState<number | null>(null);
  const [intentNotice, setIntentNotice] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .get(`/tickets/events/${event.id}/live`)
      .then((res) => {
        const rows = res.data?.data;
        if (!mounted || !Array.isArray(rows)) return;
        const map: Record<number, { quota: number; sold: number }> = {};
        rows.forEach((cat: any) => {
          map[Number(cat.id)] = {
            quota: Number(cat.quota ?? cat.kuota_total ?? 0),
            sold: Number(cat.sold ?? 0) + Number(cat.held ?? 0),
          };
        });
        setLiveQuotas(map);
      })
      .catch(() => {
        // Fallback to local event data
      });
    return () => {
      mounted = false;
    };
  }, [event.id]);

  // Stepper quantity modifier (maks 4 per transaksi, tidak melebihi sisa kuota)
  const adjustQuantity = (catId: number, delta: number, quota: number, sold: number) => {
    const live = liveQuotas[catId];
    const effectiveQuota = live ? live.quota : quota;
    const effectiveSold = live ? live.sold : sold;
    const available = Math.max(0, effectiveQuota - effectiveSold);
    const current = selectedCounts[catId] || 0;
    const next = Math.max(0, current + delta);
    if (next <= Math.min(available, UI_LABELS.maxTicketsPerOrder)) {
      setSelectedCounts((prev) => ({
        ...prev,
        [catId]: next,
      }));
    }
  };

  // Calculate order items and total
  const selectedItems = useMemo(() => {
    return event.ticketCategories
      .filter((cat) => (selectedCounts[cat.id] || 0) > 0)
      .map((cat) => ({
        category: cat,
        quantity: selectedCounts[cat.id],
        subtotal: cat.price * selectedCounts[cat.id],
      }));
  }, [event.ticketCategories, selectedCounts]);

  const totalTickets = selectedItems.reduce((acc, it) => acc + it.quantity, 0);
  const subtotal = selectedItems.reduce((acc, it) => acc + it.subtotal, 0);
  const serviceFee = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + serviceFee;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  const handleProceedToCheckout = () => {
    if (totalTickets === 0) return;
    
    // Store current pending booking payload in localStorage for seamless checkout
    const bookingPayload = {
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.dateFormatted,
      eventTime: event.time,
      venueName: event.venueName || event.location,
      posterImage: event.posterImage,
      items: selectedItems.map(it => ({
        categoryId: it.category.id,
        categoryName: it.category.name,
        price: it.category.price,
        quantity: it.quantity,
        subtotal: it.subtotal,
      })),
      subtotal,
      serviceFee,
      grandTotal,
    };
    // Auth Gate: if not logged in, save intent and go directly to login page (no popup)
    if (!user) {
      const primaryItem = selectedItems[0];
      if (primaryItem) {
        savePurchaseIntent({
          concertId: event.id,
          categoryId: primaryItem.category.id,
          qty: primaryItem.quantity,
          returnTo: `/events/${event.id}`,
        });
      }
      setRoleBlocked(false);
      navigate(`/login?redirect=${encodeURIComponent(`/events/${event.id}`)}`);
      return;
    }

    // Role Enforcement: Admin and Petugas cannot checkout
    const normalizedRole = user.role.toUpperCase();
    if (normalizedRole !== 'USER' && normalizedRole !== 'CUSTOMER') {
      setRoleBlocked(true);
      setAuthModalOpen(true);
      return;
    }

    localStorage.setItem('concertix_current_booking', JSON.stringify(bookingPayload));
    clearPurchaseIntent();
    navigate('/checkout');
  };

  // Restore purchase intent after login/register and auto-continue to checkout if valid
  useEffect(() => {
    if (!user) return;
    const normalizedRole = user.role.toUpperCase();
    if (normalizedRole !== 'USER' && normalizedRole !== 'CUSTOMER') return;

    const intent = loadPurchaseIntent();
    if (!intent || intent.concertId !== event.id) return;

    const cat = event.ticketCategories.find((c) => c.id === intent.categoryId);
    if (!cat) {
      clearPurchaseIntent();
      return;
    }

    const live = liveQuotas[cat.id];
    const effectiveQuota = live ? live.quota : cat.quota;
    const effectiveSold = live ? live.sold : cat.sold;
    const available = Math.max(0, effectiveQuota - effectiveSold);

    if (available < intent.qty || available <= 0) {
      clearPurchaseIntent();
      setIntentNotice('Maaf, kuota kategori yang kamu pilih sebelumnya sudah habis atau tidak mencukupi. Silakan pilih kategori lain.');
      return;
    }

    setSelectedCounts({ [cat.id]: intent.qty });
    setHighlightedCatId(cat.id);
    setIntentNotice(`Pilihan ${cat.name} (${intent.qty} tiket) dipulihkan. Melanjutkan ke checkout...`);

    const timer = setTimeout(() => {
      const sub = cat.price * intent.qty;
      const fee = Math.round(sub * 0.05);
      localStorage.setItem(
        'concertix_current_booking',
        JSON.stringify({
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.dateFormatted,
          eventTime: event.time,
          venueName: event.venueName || event.location,
          posterImage: event.posterImage,
          items: [
            {
              categoryId: cat.id,
              categoryName: cat.name,
              price: cat.price,
              quantity: intent.qty,
              subtotal: sub,
            },
          ],
          subtotal: sub,
          serviceFee: fee,
          grandTotal: sub + fee,
        })
      );
      clearPurchaseIntent();
      navigate('/checkout');
    }, 900);

    return () => clearTimeout(timer);
  }, [user, event, liveQuotas, navigate]);

  return (
    <div className="concertix-event-detail-page">
      {/* 1. Cinematic Hero Banner */}
      <div className="detail-hero-banner" style={{ backgroundImage: `url(${event.bannerImage})` }}>
        <div className="detail-hero-overlay"></div>
        <div className="detail-hero-container">
          <Link to="/" className="detail-back-link">
            <ArrowLeft size={18} /> Kembali ke Beranda
          </Link>

          <div className="hero-content-cluster">
            {/* Poster Card */}
            <div className="detail-poster-card">
              <img src={event.posterImage} alt={event.title} className="detail-poster-img" />
              {event.isSellingFast && (
                <span className="poster-status-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Flame size={13} /> Selling Fast</span>
              )}
            </div>

            {/* Event Primary Info */}
            <div className="detail-title-cluster">
              <div className="cluster-tags">
                <span className="badge badge-yellow">{event.category}</span>
                <span className="badge badge-blue">{event.genre}</span>
                <span className="verified-promotor-pill">
                  <ShieldCheck size={14} color="#10b981" /> {event.organizer}
                </span>
              </div>

              <h1 className="detail-main-title">{event.title}</h1>

              <div className="detail-meta-grid">
                <div className="meta-card">
                  <Calendar size={18} className="text-yellow" />
                  <div>
                    <span className="meta-label">Tanggal Pelaksanaan</span>
                    <strong>{event.dateFormatted}</strong>
                  </div>
                </div>

                <div className="meta-card">
                  <Clock size={18} className="text-yellow" />
                  <div>
                    <span className="meta-label">Waktu Mulai</span>
                    <strong>{event.time}</strong>
                    <span className="meta-sub">Gate: {event.gateOpen}</span>
                  </div>
                </div>

                <div className="meta-card">
                  <MapPin size={18} className="text-yellow" />
                  <div>
                    <span className="meta-label">Venue & Kota</span>
                    <strong>{event.venueName}</strong>
                    <span className="meta-sub">{event.city}</span>
                  </div>
                </div>
              </div>

              <div className="detail-social-actions">
                <button
                  className={`btn btn-secondary btn-sm action-btn ${isFavorite ? 'favorite-active' : ''}`}
                  onClick={() => setIsFavorite(!isFavorite)}
                >
                  <Heart size={16} fill={isFavorite ? '#ef4444' : 'none'} color={isFavorite ? '#ef4444' : 'currentColor'} />
                  {isFavorite ? 'Tersimpan' : 'Simpan'}
                </button>
                <button className="btn btn-secondary btn-sm action-btn" onClick={handleShare}>
                  <Share2 size={16} />
                  {copiedLink ? 'Link Tersalin!' : 'Bagikan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Two-Column Layout */}
      <div className="detail-body-container">
        {/* Left Column: Editorial Information Tabs */}
        <div className="detail-left-column">
          {/* Tab Navigation */}
          <div className="detail-tabs-bar">
            <button
              className={`tab-item ${activeTab === 'desc' ? 'active' : ''}`}
              onClick={() => setActiveTab('desc')}
            >
              Deskripsi Event
            </button>
            <button
              className={`tab-item ${activeTab === 'lineup' ? 'active' : ''}`}
              onClick={() => setActiveTab('lineup')}
            >
              Lineup & Artis
            </button>
            <button
              className={`tab-item ${activeTab === 'venue' ? 'active' : ''}`}
              onClick={() => setActiveTab('venue')}
            >
              Lokasi & Peta
            </button>
            <button
              className={`tab-item ${activeTab === 'terms' ? 'active' : ''}`}
              onClick={() => setActiveTab('terms')}
            >
              Syarat & Ketentuan
            </button>
          </div>

          {/* Tab 1: Description */}
          {activeTab === 'desc' && (
            <div className="tab-pane animate-fade-in">
              <div className="content-card">
                <h3 className="pane-title">Tentang Konser</h3>
                <p className="description-paragraph">{event.description}</p>

                <h4 className="subpane-title">Informasi Penting Sebelum Menonton</h4>
                <div className="important-info-box">
                  {event.importantInfo.map((info, idx) => (
                    <div key={idx} className="important-info-item">
                      <CheckCircle2 size={18} className="info-check-icon" />
                      <span>{info}</span>
                    </div>
                  ))}
                </div>

                <div className="guarantee-box">
                  <ShieldCheck size={26} color="#1d4ed8" />
                  <div>
                    <strong>Garansi Resmi Concertix Anti-Calo</strong>
                    <p>Semua tiket diterbitkan langsung dari sistem resmi promotor terdaftar. Dilengkapi QR Code dinamis dan verifikasi identitas di gerbang konser.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Lineup */}
          {activeTab === 'lineup' && (
            <div className="tab-pane animate-fade-in">
              <div className="content-card">
                <h3 className="pane-title">Lineup Artis & Performer</h3>
                <div className="artists-lineup-grid">
                  {event.artists.map((artist, idx) => (
                    <div key={idx} className="artist-profile-card">
                      <img src={artist.image} alt={artist.name} className="artist-avatar" />
                      <div className="artist-info">
                        <h4>{artist.name}</h4>
                        <span className="artist-role">{artist.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Venue */}
          {activeTab === 'venue' && (
            <div className="tab-pane animate-fade-in">
              <div className="content-card">
                <h3 className="pane-title">Lokasi & Denah Venue</h3>
                <div className="venue-detail-box">
                  <div className="venue-header">
                    <div>
                      <h4>{event.venueName}</h4>
                      <p className="text-muted"><MapPin size={15} /> {event.location}</p>
                    </div>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(event.location)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      Buka Google Maps <ExternalLink size={14} />
                    </a>
                  </div>

                  <div className="venue-map-preview">
                    <img
                      src="https://images.unsplash.com/photo-1576085898323-218337e3e43c?q=80&w=1000&auto=format&fit=crop"
                      alt="Venue Layout"
                      className="venue-map-img"
                    />
                    <div className="map-badge">Denah Layout Resmi Konser</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Terms */}
          {activeTab === 'terms' && (
            <div className="tab-pane animate-fade-in">
              <div className="content-card">
                <h3 className="pane-title">Syarat & Ketentuan Pembelian Tiket</h3>
                <ul className="terms-list">
                  {event.terms.map((term, idx) => (
                    <li key={idx}>
                      <span className="bullet">&bull;</span>
                      <span>{term}</span>
                    </li>
                  ))}
                  <li>
                    <span className="bullet">&bull;</span>
                    <span>Pembeli wajib mengisi data KTP/Paspor yang sah untuk setiap kepemilikan e-ticket.</span>
                  </li>
                  <li>
                    <span className="bullet">&bull;</span>
                    <span>Pembayaran dilakukan melalui gateway resmi Midtrans dalam batas waktu 15 menit.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Ticket Booking Selector */}
        <div className="detail-right-column">
          <div className="sticky-ticket-selector concertix-card">
            <div className="selector-header">
              <div className="header-icon-box">
                <Ticket size={20} />
              </div>
              <div>
                <h3>Pilih Kategori Tiket</h3>
                <p className="selector-subtitle">Maksimal {UI_LABELS.maxTicketsPerOrder} tiket per transaksi</p>
              </div>
            </div>

            {/* Ticket Categories List */}
            {intentNotice && (
              <div
                style={{
                  marginBottom: 12,
                  padding: '10px 12px',
                  borderRadius: 10,
                  backgroundColor: '#eff6ff',
                  color: '#1e40af',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {intentNotice}
              </div>
            )}
            <div className="ticket-categories-list">
              {event.ticketCategories.map((category) => {
                const count = selectedCounts[category.id] || 0;
                const live = liveQuotas[category.id];
                const effectiveQuota = live ? live.quota : category.quota;
                const effectiveSold = live ? live.sold : category.sold;
                const available = Math.max(0, effectiveQuota - effectiveSold);
                const isSoldOut = available <= 0;
                const slotBadge = getSlotBadgeInfo(available, effectiveQuota);

                return (
                  <div
                    key={category.id}
                    className={`ticket-category-item ${count > 0 ? 'selected' : ''} ${isSoldOut ? 'sold-out' : ''} ${highlightedCatId === category.id ? 'concertix-pulse-badge' : ''}`}
                  >
                    <div className="cat-top-row">
                      <div>
                        <h4 className="cat-name">{category.name}</h4>
                        <div className="cat-price">{formatIDR(category.price)}</div>
                      </div>

                      {/* Stepper counter */}
                      <div className="cat-stepper">
                        <button
                          type="button"
                          className="stepper-btn minus"
                          onClick={() => adjustQuantity(category.id, -1, category.quota, category.sold)}
                          disabled={count === 0}
                          aria-label="Kurangi tiket"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="stepper-count">{count}</span>
                        <button
                          type="button"
                          className="stepper-btn plus"
                          onClick={() => adjustQuantity(category.id, 1, category.quota, category.sold)}
                          disabled={isSoldOut || count >= available || count >= UI_LABELS.maxTicketsPerOrder}
                          aria-label="Tambah tiket"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="cat-quota-status" style={{ marginTop: 8 }}>
                      <StatusBadge variant={slotBadge.variant} label={slotBadge.label} pulse={slotBadge.pulse} />
                    </div>

                    {/* Benefits bullet list */}
                    <ul className="cat-benefits-list">
                      {category.benefits.map((benefit, bIdx) => (
                        <li key={bIdx}>
                          <CheckCircle2 size={12} className="benefit-check" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Real-time Order Summary */}
            <div className="selector-summary-box">
              <div className="summary-row">
                <span>Tiket Dipilih ({totalTickets})</span>
                <strong>{formatIDR(subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>Biaya Layanan & Pajak (5%)</span>
                <span>{formatIDR(serviceFee)}</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row total-row">
                <span>Total Estimasi</span>
                <span className="grand-total-amount">{formatIDR(grandTotal)}</span>
              </div>
            </div>

            {/* Action CTA */}
            <button
              className="btn btn-primary btn-lg checkout-trigger-btn"
              disabled={totalTickets === 0}
              onClick={handleProceedToCheckout}
            >
              <span>Lanjut ke Pembayaran ({totalTickets})</span>
              <ArrowRight size={18} />
            </button>

            <div className="secure-checkout-notice">
              <ShieldCheck size={16} color="#10b981" />
              <span>Pembayaran aman & instan via Midtrans Snap</span>
            </div>
          </div>
        </div>
      </div>
      <AuthGateModal
        open={authModalOpen}
        returnTo={`/events/${event.id}`}
        roleBlocked={roleBlocked}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export default EventDetail;
