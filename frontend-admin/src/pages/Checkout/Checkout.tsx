import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Tag,
  AlertCircle,
  Lock,
  ArrowRight
} from 'lucide-react';
import './Checkout.css';
import { useAuth } from '../../context/AuthContext';
import { INITIAL_EVENTS, formatIDR } from '../../services/eventData';
import { TicketStore } from '../../services/ticketStore';
import type { BuyerInfo } from '../../services/ticketStore';

export function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Load current booking payload from localStorage or fallback to default
  const [bookingData] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('concertix_current_booking');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    // Fallback if accessed directly
    const defaultEvent = INITIAL_EVENTS[0];
    const cat = defaultEvent.ticketCategories[1];
    return {
      eventId: defaultEvent.id,
      eventTitle: defaultEvent.title,
      eventDate: defaultEvent.dateFormatted,
      eventTime: defaultEvent.time,
      venueName: defaultEvent.venueName,
      posterImage: defaultEvent.posterImage,
      items: [{ categoryId: cat.id, categoryName: cat.name, price: cat.price, quantity: 1, subtotal: cat.price }],
      subtotal: cat.price,
      serviceFee: Math.round(cat.price * 0.05),
      grandTotal: cat.price + Math.round(cat.price * 0.05),
    };
  });

  // Buyer Form State
  const [fullName, setFullName] = useState(user?.name || 'Nadindra Putra');
  const [email, setEmail] = useState(user?.email || 'user@tixy.com');
  const [phone, setPhone] = useState(user?.phone || '081234567890');
  const [identityNumber, setIdentityNumber] = useState('3171012908950001');

  // Attendee details
  const [useBuyerAsAttendee, setUseBuyerAsAttendee] = useState(true);
  const [attendeeName, setAttendeeName] = useState(user?.name || 'Nadindra Putra');
  const [attendeeId, setAttendeeId] = useState('3171012908950001');

  // Voucher
  const [voucherInput, setVoucherInput] = useState('CONCERTIXFIRST');
  const [appliedVoucher, setAppliedVoucher] = useState('CONCERTIXFIRST');
  const [discountAmount, setDiscountAmount] = useState(100000);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [voucherSuccess, setVoucherSuccess] = useState<string | null>('Diskon Rp 100.000 berhasil diterapkan!');

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'BCA_VA' | 'MANDIRI_VA' | 'BNI_VA' | 'BRI_VA' | 'CREDIT_CARD' | 'GOPAY'>('QRIS');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Calculations
  const subtotal = bookingData.subtotal;
  const serviceFee = bookingData.serviceFee;
  const finalTotal = Math.max(0, subtotal + serviceFee - discountAmount);

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherError(null);
    setVoucherSuccess(null);

    const code = voucherInput.trim().toUpperCase();
    if (code === 'CONCERTIXFIRST') {
      setAppliedVoucher('CONCERTIXFIRST');
      setDiscountAmount(100000);
      setVoucherSuccess('Voucher CONCERTIXFIRST aktif! Potongan Rp 100.000.');
    } else if (code === 'KONSERHEMAT') {
      setAppliedVoucher('KONSERHEMAT');
      setDiscountAmount(50000);
      setVoucherSuccess('Voucher KONSERHEMAT aktif! Potongan Rp 50.000.');
    } else {
      setVoucherError('Kode voucher tidak valid atau telah kadaluarsa.');
      setDiscountAmount(0);
      setAppliedVoucher('');
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !identityNumber) {
      alert('Harap lengkapi semua data pemesan.');
      return;
    }
    if (!agreeTerms) {
      alert('Harap setujui Syarat dan Ketentuan Pembelian Tiket.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Find event object
      const targetEvent = INITIAL_EVENTS.find(e => e.id === bookingData.eventId) || INITIAL_EVENTS[0];

      // Formulate buyer info
      const buyer: BuyerInfo = {
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phone.trim(),
        identityNumber: identityNumber.trim(),
      };

      // Create new order in TicketStore
      const newOrder = TicketStore.createOrder({
        event: targetEvent,
        buyer,
        items: bookingData.items,
        voucherCode: appliedVoucher || undefined,
        discount: discountAmount,
        paymentMethod: getPaymentMethodLabel(paymentMethod),
      });

      // Try calling backend Midtrans endpoint if server is reachable
      try {
        await fetch('http://localhost:3000/api/payments/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('tixy_token') || ''}`,
          },
          body: JSON.stringify({
            orderId: Date.now(),
            orderCode: newOrder.orderCode,
            totalAmount: finalTotal,
            itemDetails: newOrder.items.map(i => ({
              id: `ITEM-${i.categoryId}`,
              price: i.price,
              quantity: i.quantity,
              name: i.categoryName,
            })),
          }),
        });
      } catch (backendErr) {
        // Safe fallback - TicketStore handles payment verification
      }

      // Navigate to payment page
      navigate(`/payment/${newOrder.orderCode}`);
    } catch (err: any) {
      alert('Terjadi kesalahan saat memproses pesanan: ' + (err.message || 'Coba lagi'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPaymentMethodLabel = (method: string): string => {
    switch (method) {
      case 'QRIS': return 'QRIS (GoPay, OVO, Dana, ShopeePay)';
      case 'BCA_VA': return 'BCA Virtual Account';
      case 'MANDIRI_VA': return 'Mandiri Virtual Account';
      case 'BNI_VA': return 'BNI Virtual Account';
      case 'BRI_VA': return 'BRI Virtual Account';
      case 'CREDIT_CARD': return 'Kartu Kredit / Debit (Visa/Mastercard)';
      case 'GOPAY': return 'GoPay';
      default: return 'Midtrans Snap';
    }
  };

  return (
    <div className="concertix-checkout-page">
      <div className="checkout-container">
        {/* Progress Breadcrumbs */}
        <div className="checkout-progress-bar concertix-card">
          <Link to={`/events/${bookingData.eventId}`} className="back-btn">
            <ArrowLeft size={16} /> Ubah Tiket
          </Link>
          <div className="steps-flow">
            <span className="step done">1. Pilih Tiket</span>
            <span className="step-arrow">&rarr;</span>
            <span className="step current">2. Data Pemesan & Pembayaran</span>
            <span className="step-arrow">&rarr;</span>
            <span className="step">3. Selesai & E-Ticket</span>
          </div>
        </div>

        <form onSubmit={handlePaymentSubmit}>
          <div className="checkout-columns-grid">
            {/* Left Column: Buyer Info & Payment Options */}
            <div className="checkout-left-column">
              {/* Card 1: Data Pemesan */}
              <div className="concertix-card form-section-card">
                <div className="section-title-wrap">
                  <span className="step-badge">1</span>
                  <div>
                    <h3 className="section-heading">Data Pemesan (Buyer Information)</h3>
                    <p className="section-desc">E-Ticket dan bukti konfirmasi resmi akan dikirimkan ke kontak ini.</p>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Nama Lengkap (Sesuai KTP) *</label>
                    <input
                      type="text"
                      required
                      className="form-control"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Nadindra Putra"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alamat Email *</label>
                    <input
                      type="email"
                      required
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nomor WhatsApp / HP *</label>
                    <input
                      type="tel"
                      required
                      className="form-control"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="081234567890"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nomor KTP / Paspor (NIK) *</label>
                    <input
                      type="text"
                      required
                      className="form-control"
                      value={identityNumber}
                      onChange={(e) => setIdentityNumber(e.target.value)}
                      placeholder="3171012908950001"
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Data Pengunjung / Pemegang Tiket */}
              <div className="concertix-card form-section-card">
                <div className="section-title-wrap">
                  <span className="step-badge">2</span>
                  <div>
                    <h3 className="section-heading">Data Pemegang Tiket (Attendee)</h3>
                    <p className="section-desc">Identitas yang akan dicetak di barcode E-Ticket saat verifikasi gate.</p>
                  </div>
                </div>

                <label className="checkbox-toggle-label">
                  <input
                    type="checkbox"
                    checked={useBuyerAsAttendee}
                    onChange={(e) => setUseBuyerAsAttendee(e.target.checked)}
                  />
                  <span>Sama dengan data pemesan di atas</span>
                </label>

                {!useBuyerAsAttendee && (
                  <div className="form-grid-2 mt-4">
                    <div className="form-group">
                      <label className="form-label">Nama Pengunjung *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={attendeeName}
                        onChange={(e) => setAttendeeName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Nomor Identitas KTP Pengunjung *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={attendeeId}
                        onChange={(e) => setAttendeeId(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Card 3: Metode Pembayaran (Midtrans Snap) */}
              <div className="concertix-card form-section-card">
                <div className="section-title-wrap">
                  <span className="step-badge">3</span>
                  <div>
                    <h3 className="section-heading">Metode Pembayaran (Midtrans Gateway)</h3>
                    <p className="section-desc">Pilih metode pembayaran aman dan terverifikasi secara instan.</p>
                  </div>
                </div>

                <div className="payment-options-grid">
                  {/* QRIS */}
                  <label className={`payment-method-item ${paymentMethod === 'QRIS' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="QRIS"
                      checked={paymentMethod === 'QRIS'}
                      onChange={() => setPaymentMethod('QRIS')}
                    />
                    <div className="method-info">
                      <div className="method-top">
                        <span className="method-title">QRIS (Semua E-Wallet & M-Banking)</span>
                        <span className="badge badge-yellow">Instan</span>
                      </div>
                      <p className="method-desc">GoPay, ShopeePay, OVO, Dana, BCA Mobile, Livin', BRImo.</p>
                    </div>
                  </label>

                  {/* BCA VA */}
                  <label className={`payment-method-item ${paymentMethod === 'BCA_VA' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="BCA_VA"
                      checked={paymentMethod === 'BCA_VA'}
                      onChange={() => setPaymentMethod('BCA_VA')}
                    />
                    <div className="method-info">
                      <div className="method-top">
                        <span className="method-title">BCA Virtual Account</span>
                        <span className="badge badge-blue">Otomatis</span>
                      </div>
                      <p className="method-desc">Verifikasi otomatis tanpa perlu upload bukti transfer.</p>
                    </div>
                  </label>

                  {/* Mandiri VA */}
                  <label className={`payment-method-item ${paymentMethod === 'MANDIRI_VA' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="MANDIRI_VA"
                      checked={paymentMethod === 'MANDIRI_VA'}
                      onChange={() => setPaymentMethod('MANDIRI_VA')}
                    />
                    <div className="method-info">
                      <div className="method-top">
                        <span className="method-title">Mandiri Virtual Account (Livin')</span>
                      </div>
                      <p className="method-desc">Pembayaran praktis dari ATM atau aplikasi Livin' by Mandiri.</p>
                    </div>
                  </label>

                  {/* BNI VA */}
                  <label className={`payment-method-item ${paymentMethod === 'BNI_VA' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="BNI_VA"
                      checked={paymentMethod === 'BNI_VA'}
                      onChange={() => setPaymentMethod('BNI_VA')}
                    />
                    <div className="method-info">
                      <div className="method-top">
                        <span className="method-title">BNI Virtual Account</span>
                      </div>
                      <p className="method-desc">Dapat dibayar dari semua jaringan ATM dan BNI Mobile.</p>
                    </div>
                  </label>

                  {/* BRI VA */}
                  <label className={`payment-method-item ${paymentMethod === 'BRI_VA' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="BRI_VA"
                      checked={paymentMethod === 'BRI_VA'}
                      onChange={() => setPaymentMethod('BRI_VA')}
                    />
                    <div className="method-info">
                      <div className="method-top">
                        <span className="method-title">BRI Virtual Account (BRIVA)</span>
                      </div>
                      <p className="method-desc">Tersedia di BRImo dan ATM BRI di seluruh Indonesia.</p>
                    </div>
                  </label>

                  {/* Kartu Kredit */}
                  <label className={`payment-method-item ${paymentMethod === 'CREDIT_CARD' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="CREDIT_CARD"
                      checked={paymentMethod === 'CREDIT_CARD'}
                      onChange={() => setPaymentMethod('CREDIT_CARD')}
                    />
                    <div className="method-info">
                      <div className="method-top">
                        <span className="method-title">Kartu Kredit / Debit (Visa / Mastercard)</span>
                      </div>
                      <p className="method-desc">Dilindungi dengan enkripsi 3D Secure OTP Bank.</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Agreement */}
              <div className="agreement-box">
                <label className="checkbox-agree">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                  />
                  <span>
                    Saya menyatakan data yang saya isi telah benar, dan saya menyetujui seluruh{' '}
                    <a href="/#terms" target="_blank" rel="noreferrer">Syarat & Ketentuan Pembelian Tiket Konser Concertix</a>.
                  </span>
                </label>
              </div>
            </div>

            {/* Right Column: Sticky Order Summary & Voucher */}
            <div className="checkout-right-column">
              <div className="concertix-card summary-card-sticky">
                {/* Event Mini Card */}
                <div className="event-compact-card">
                  <img src={bookingData.posterImage} alt={bookingData.eventTitle} className="mini-poster" />
                  <div className="mini-info">
                    <span className="badge badge-yellow">KONSER RESMI</span>
                    <h4 className="mini-title">{bookingData.eventTitle}</h4>
                    <p className="mini-meta"><Calendar size={13} /> {bookingData.eventDate}</p>
                    <p className="mini-meta"><MapPin size={13} /> {bookingData.venueName}</p>
                  </div>
                </div>

                <div className="card-divider"></div>

                {/* Selected Tickets Breakdown */}
                <h4 className="summary-section-title">Tiket yang Dipesan</h4>
                <div className="selected-tickets-list">
                  {bookingData.items.map((item: any, idx: number) => (
                    <div key={idx} className="ticket-item-row">
                      <div>
                        <div className="ticket-item-name">{item.categoryName}</div>
                        <div className="ticket-item-unit">{formatIDR(item.price)} &times; {item.quantity}</div>
                      </div>
                      <strong className="ticket-item-subtotal">{formatIDR(item.subtotal)}</strong>
                    </div>
                  ))}
                </div>

                <div className="card-divider"></div>

                {/* Voucher Promo Input */}
                <h4 className="summary-section-title">Kode Promo / Voucher</h4>
                <div className="voucher-input-box">
                  <div className="voucher-input-wrap">
                    <Tag size={16} className="tag-icon" />
                    <input
                      type="text"
                      placeholder="Masukkan kode promo"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value)}
                    />
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleApplyVoucher}>
                      Terapkan
                    </button>
                  </div>
                  {voucherSuccess && (
                    <div className="voucher-msg success">
                      <CheckCircle2 size={14} /> {voucherSuccess}
                    </div>
                  )}
                  {voucherError && (
                    <div className="voucher-msg error">
                      <AlertCircle size={14} /> {voucherError}
                    </div>
                  )}
                </div>

                <div className="card-divider"></div>

                {/* Price Breakdown */}
                <div className="price-breakdown-list">
                  <div className="breakdown-row">
                    <span>Subtotal Tiket</span>
                    <strong>{formatIDR(subtotal)}</strong>
                  </div>
                  <div className="breakdown-row">
                    <span>Biaya Layanan & Pajak (5%)</span>
                    <span>{formatIDR(serviceFee)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="breakdown-row discount-row">
                      <span>Diskon Voucher ({appliedVoucher})</span>
                      <strong className="discount-value">- {formatIDR(discountAmount)}</strong>
                    </div>
                  )}
                  <div className="breakdown-divider"></div>
                  <div className="breakdown-row total-row">
                    <span>Total Tagihan</span>
                    <span className="total-highlight">{formatIDR(finalTotal)}</span>
                  </div>
                </div>

                {/* Submit CTA */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-accent btn-lg submit-payment-btn"
                >
                  <Lock size={18} />
                  <span>{isSubmitting ? 'Memproses Pesanan...' : 'Bayar Sekarang'}</span>
                  <ArrowRight size={18} />
                </button>

                <div className="payment-security-footer">
                  <ShieldCheck size={16} color="#10b981" />
                  <span>Enkripsi 256-Bit SSL Terverifikasi Midtrans</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
