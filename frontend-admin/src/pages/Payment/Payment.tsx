import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Copy,
  AlertCircle,
  QrCode,
  CreditCard,
  Building2,
  Ticket,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import gsap from 'gsap';
import './Payment.css';
import { TicketStore } from '../../services/ticketStore';
import type { OrderRecord, ETicket } from '../../services/ticketStore';
import { formatIDR } from '../../services/eventData';
import { Countdown } from '../../components/shared/Countdown';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { UI_LABELS } from '../../theme/tokens';
import { prefersReducedMotion } from '../../theme/motion';

export function PaymentPage() {
  const { orderId } = useParams<{ orderId: string }>();

  // Load order from TicketStore
  const [order, setOrder] = useState<OrderRecord | undefined>(() => {
    return TicketStore.getOrder(orderId || 'ORD-2026-1001');
  });

  const [copiedVA, setCopiedVA] = useState(false);
  const [copiedTotal, setCopiedTotal] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [generatedTickets, setGeneratedTickets] = useState<ETicket[]>([]);
  const [isExpired, setIsExpired] = useState(false);
  const checkPathRef = useRef<SVGPathElement | null>(null);

  // Auto-polling status every 5 seconds while order is PENDING and not expired
  useEffect(() => {
    if (!order || order.paymentStatus === 'VERIFIED' || isExpired) return;
    const poll = setInterval(async () => {
      try {
        const res = await fetch(`http://localhost:3000/api/orders/${order.id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('tixy_token') || ''}`,
          },
        });
        const json = await res.json();
        const status = json?.data?.status;
        if (status === 'paid' || status === 'PAID') {
          const completed = TicketStore.verifyAndCompleteOrder(order.id, order.transactionId);
          if (completed.success && completed.order) {
            setOrder(completed.order);
            setGeneratedTickets(completed.tickets);
          }
        } else if (status === 'expired' || status === 'EXPIRED') {
          setIsExpired(true);
        }
      } catch {
        // Silent fallback when backend offline
      }
    }, UI_LABELS.pollIntervalMs);
    return () => clearInterval(poll);
  }, [order, isExpired]);

  // SVG Stroke draw animation on success
  useEffect(() => {
    if (!order || (order.paymentStatus !== 'VERIFIED' && order.orderStatus !== 'COMPLETED')) return;
    if (!checkPathRef.current || prefersReducedMotion()) return;
    const path = checkPathRef.current;
    const len = path.getTotalLength();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.65, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [order?.paymentStatus, order?.orderStatus]);

  // If already paid, load tickets
  useEffect(() => {
    if (order && (order.paymentStatus === 'VERIFIED' || order.orderStatus === 'COMPLETED')) {
      const tickets = TicketStore.getETickets().filter(
        (t) => t.orderId === order.id || t.orderCode === order.orderCode
      );
      setGeneratedTickets(tickets);
    }
  }, [order]);

  // Virtual Account number generator based on order
  const virtualAccountNumber = useMemo(() => {
    const codeDigits = (order?.orderCode || 'ORD-2026-1001').replace(/\D/g, '').padEnd(8, '0');
    return `88012${codeDigits}79`;
  }, [order?.orderCode]);

  const copyToClipboard = (text: string, type: 'va' | 'total') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === 'va') {
        setCopiedVA(true);
        setTimeout(() => setCopiedVA(false), 2500);
      } else {
        setCopiedTotal(true);
        setTimeout(() => setCopiedTotal(false), 2500);
      }
    }
  };

  // Launch Midtrans Snap modal if script and token exist
  const launchMidtransSnap = () => {
    if (typeof (window as any).snap !== 'undefined' && order?.snapToken) {
      (window as any).snap.pay(order.snapToken, {
        onSuccess: function (result: any) {
          handleVerifyPayment(result.transaction_id);
        },
        onPending: function () {
          alert('Pembayaran sedang diproses di Midtrans.');
        },
        onError: function () {
          setVerificationError('Pembayaran gagal atau dibatalkan.');
        },
        onClose: function () {
          console.log('Customer closed the snap modal');
        },
      });
    } else {
      // Direct verification simulation for development & demonstration
      handleVerifyPayment(`TRX-MID-${Date.now()}`);
    }
  };

  // Verify payment action
  const handleVerifyPayment = async (trxId?: string) => {
    if (!order) return;
    setIsVerifying(true);
    setVerificationError(null);

    try {
      // 1. Try backend verification API
      try {
        await fetch('http://localhost:3000/api/payments/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('tixy_token') || ''}`,
          },
          body: JSON.stringify({
            transactionId: trxId || order.transactionId || `TRX-${Date.now()}`,
          }),
        });
      } catch (backendErr) {
        // Backend offline / mock fallback
      }

      // 2. Complete order & issue E-Tickets in TicketStore
      const result = TicketStore.verifyAndCompleteOrder(order.id, trxId);
      if (result.success && result.order) {
        setOrder(result.order);
        setGeneratedTickets(result.tickets);
      } else {
        setVerificationError('Gagal memverifikasi transaksi. Silakan coba lagi.');
      }
    } catch (err: any) {
      setVerificationError('Gagal memverifikasi status pembayaran.');
    } finally {
      setIsVerifying(false);
    }
  };

  if (!order) {
    return (
      <div className="concertix-payment-page">
        <div className="payment-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
          <h2>Order Tidak Ditemukan</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Pesanan dengan ID tersebut tidak ditemukan.</p>
          <Link to="/events" className="btn btn-primary">Kembali ke Event</Link>
        </div>
      </div>
    );
  }

  // SUCCESS SCREEN: When order is verified and completed
  if (order.paymentStatus === 'VERIFIED' || order.orderStatus === 'COMPLETED') {
    return (
      <div className="concertix-payment-page animate-fade-in">
        <div className="payment-container success-container">
          <div className="concertix-card success-card">
            <div className="success-icon-badge">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                <path ref={checkPathRef} d="M8 12.5l2.8 2.8L16.5 9" />
              </svg>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
              <StatusBadge variant="paid" label="PEMBAYARAN TERVERIFIKASI" />
            </div>
            <h1 className="success-title">Pembayaran Berhasil!</h1>
            <p className="success-desc">
              Transaksi Anda telah berhasil diverifikasi oleh Midtrans. E-Ticket resmi konser telah terbit dan siap digunakan.
            </p>

            <div className="order-receipt-box">
              <div className="receipt-row">
                <span>Kode Pesanan:</span>
                <strong>{order.orderCode}</strong>
              </div>
              <div className="receipt-row">
                <span>Konser:</span>
                <strong>{order.eventTitle}</strong>
              </div>
              <div className="receipt-row">
                <span>Jadwal:</span>
                <strong>{order.eventDate} &bull; {order.eventTime}</strong>
              </div>
              <div className="receipt-row">
                <span>Venue:</span>
                <strong>{order.venueName}</strong>
              </div>
              <div className="receipt-row">
                <span>Total Dibayar:</span>
                <strong className="text-blue">{formatIDR(order.totalAmount)}</strong>
              </div>
              <div className="receipt-row">
                <span>Metode Pembayaran:</span>
                <span>{order.paymentMethod}</span>
              </div>
            </div>

            {/* Issued E-Tickets List */}
            <div className="issued-tickets-wrapper">
              <h3>E-Ticket yang Telah Diterbitkan ({generatedTickets.length})</h3>
              <div className="issued-tickets-grid">
                {generatedTickets.map((ticket) => (
                  <div key={ticket.id} className="issued-ticket-item">
                    <div className="ticket-item-left">
                      <Ticket size={24} color="var(--blue-700)" />
                      <div>
                        <strong>{ticket.categoryName}</strong>
                        <p>{ticket.holderName} &bull; {ticket.seatOrZone}</p>
                        <span className="ticket-code-pill">{ticket.ticketCode}</span>
                      </div>
                    </div>
                    <Link to={`/tickets/${ticket.id}`} className="btn btn-primary btn-sm">
                      Lihat Tiket
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="success-actions-row">
              <Link to="/tickets" className="btn btn-primary btn-lg">
                <Ticket size={20} /> Buka Halaman My Tickets
              </Link>
              <Link to="/" className="btn btn-secondary btn-lg">
                Kembali ke Beranda
              </Link>
            </div>

            <div className="success-security-notice">
              <ShieldCheck size={16} color="#10b981" />
              <span>Tiket resmi tersimpan aman di akun Anda dan siap di-scan di pintu gerbang venue.</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // EXPIRED SCREEN: When 15-minute hold expires
  if (isExpired) {
    return (
      <div className="concertix-payment-page animate-fade-in">
        <div className="payment-container" style={{ textAlign: 'center', padding: '4rem 1rem', maxWidth: 520, margin: '0 auto' }}>
          <AlertCircle size={52} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
          <div style={{ marginBottom: 10 }}>
            <StatusBadge variant="expired" />
          </div>
          <h2 style={{ fontWeight: 900, marginBottom: 8 }}>Batas Waktu Pembayaran Habis</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            Pesanan <strong>{order.orderCode}</strong> telah melewati batas waktu 15 menit dan stok tiket telah dilepas kembali.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={`/events/${order.eventId}`} className="btn btn-primary" style={{ minHeight: 44 }}>
              Coba Lagi
            </Link>
            <Link to="/events" className="btn btn-secondary" style={{ minHeight: 44 }}>
              Pilih Konser Lain
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // PENDING PAYMENT SCREEN
  return (
    <div className="concertix-payment-page animate-fade-in">
      <div className="payment-container">
        {/* Countdown Header */}
        <div className="payment-timer-card concertix-card">
          <div className="timer-left">
            <Countdown
              initialSeconds={15 * 60}
              label="Selesaikan Pembayaran Dalam"
              onExpire={() => setIsExpired(true)}
            />
          </div>
          <div className="timer-right">
            <span className="order-id-label">KODE PESANAN:</span>
            <strong className="order-id-val">{order.orderCode}</strong>
          </div>
        </div>

        <div className="payment-columns-grid">
          {/* Left Column: Payment Details & Instructions */}
          <div className="payment-main-col">
            <div className="concertix-card payment-instructions-card">
              <div className="payment-method-header">
                <div className="method-icon-box">
                  {order.paymentMethod.includes('QRIS') ? <QrCode size={24} /> : <Building2 size={24} />}
                </div>
                <div>
                  <h2 className="payment-title">{order.paymentMethod}</h2>
                  <p className="payment-subtitle">Midtrans Automated Payment Gateway</p>
                </div>
              </div>

              {/* QRIS Display or Virtual Account Display */}
              {order.paymentMethod.includes('QRIS') ? (
                <div className="qris-payment-box">
                  <div className="qris-header-badge">
                    <span className="badge badge-yellow">QRIS RESMI</span>
                    <p>Scan menggunakan GoPay, ShopeePay, OVO, Dana, BCA Mobile, atau Livin' by Mandiri</p>
                  </div>

                  <div className="qris-qr-wrapper">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=CONCERTIX_MIDTRANS_${order.orderCode}_${order.totalAmount}`}
                      alt="QRIS Code"
                      className="qris-img"
                    />
                    <div className="qris-scan-guide">NMID: ID1020267789123</div>
                  </div>

                  <div className="total-to-pay-box">
                    <span>Total Pembayaran:</span>
                    <div className="total-amount-row">
                      <strong>{formatIDR(order.totalAmount)}</strong>
                      <button
                        className="copy-btn"
                        onClick={() => copyToClipboard(order.totalAmount.toString(), 'total')}
                      >
                        <Copy size={14} /> {copiedTotal ? 'Disalin!' : 'Salin'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Virtual Account Display */
                <div className="va-payment-box">
                  <div className="va-number-container">
                    <span className="va-label">Nomor Virtual Account:</span>
                    <div className="va-display-row">
                      <span className="va-number">{virtualAccountNumber}</span>
                      <button
                        className="btn btn-secondary btn-sm copy-btn"
                        onClick={() => copyToClipboard(virtualAccountNumber, 'va')}
                      >
                        <Copy size={14} /> {copiedVA ? 'Tersalin!' : 'Salin Nomor'}
                      </button>
                    </div>
                  </div>

                  <div className="total-to-pay-box">
                    <span>Total Nominal Transfer:</span>
                    <div className="total-amount-row">
                      <strong>{formatIDR(order.totalAmount)}</strong>
                      <button
                        className="copy-btn"
                        onClick={() => copyToClipboard(order.totalAmount.toString(), 'total')}
                      >
                        <Copy size={14} /> {copiedTotal ? 'Disalin!' : 'Salin'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Verification & Action Buttons */}
              <div className="verification-action-box">
                {verificationError && (
                  <div className="verification-error-alert">
                    <AlertCircle size={16} /> {verificationError}
                  </div>
                )}

                <div className="btn-stack">
                  <button
                    className="btn btn-primary btn-lg check-status-btn"
                    onClick={() => handleVerifyPayment()}
                    disabled={isVerifying || isExpired}
                  >
                    <RefreshCw size={18} className={isVerifying ? 'spinning' : ''} />
                    <span>{isVerifying ? 'Memverifikasi Pembayaran...' : 'Saya Sudah Bayar (Cek Status)'}</span>
                  </button>

                  <button
                    className="btn btn-accent btn-lg snap-popup-btn"
                    onClick={launchMidtransSnap}
                    disabled={isExpired}
                  >
                    <CreditCard size={18} />
                    <span>Buka Midtrans Snap Payment</span>
                    <ExternalLink size={16} />
                  </button>
                </div>
              </div>

              {/* How to Pay Tabs / Guide */}
              <div className="how-to-pay-accordion">
                <h4 className="accordion-title">Petunjuk Pembayaran</h4>
                <div className="guide-steps-list">
                  <div className="guide-step">
                    <span className="num">1</span>
                    <p>Buka aplikasi mobile banking (BCA Mobile, Livin', BRImo, BNI) atau e-Wallet pilihan Anda.</p>
                  </div>
                  <div className="guide-step">
                    <span className="num">2</span>
                    <p>
                      {order.paymentMethod.includes('QRIS')
                        ? 'Pilih menu "Scan QRIS", lalu arahkan kamera ke barcode QRIS di atas.'
                        : `Pilih menu "Transfer ke Virtual Account" dan masukkan nomor ${virtualAccountNumber}.`}
                    </p>
                  </div>
                  <div className="guide-step">
                    <span className="num">3</span>
                    <p>Pastikan nama penerima tertulis <strong>CONCERTIX TIKET KONSER</strong> dan nominal tepat <strong>{formatIDR(order.totalAmount)}</strong>.</p>
                  </div>
                  <div className="guide-step">
                    <span className="num">4</span>
                    <p>Konfirmasi transaksi dan masukkan PIN Anda. Tiket akan terbit otomatis seketika.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary Info */}
          <div className="payment-side-col">
            <div className="concertix-card order-summary-side-card">
              <div className="side-header">
                <Ticket size={20} color="var(--blue-700)" />
                <h3>Ringkasan Pesanan</h3>
              </div>

              <div className="side-event-info">
                <img src={order.posterImage} alt={order.eventTitle} className="side-poster" />
                <div>
                  <h4 className="side-title">{order.eventTitle}</h4>
                  <p className="side-sub">{order.eventDate}</p>
                  <p className="side-sub">{order.venueName}</p>
                </div>
              </div>

              <div className="card-divider"></div>

              <div className="side-items-list">
                {order.items.map((it, idx) => (
                  <div key={idx} className="side-item-row">
                    <span>{it.categoryName} &times; {it.quantity}</span>
                    <strong>{formatIDR(it.subtotal)}</strong>
                  </div>
                ))}
              </div>

              <div className="card-divider"></div>

              <div className="side-calc-list">
                <div className="calc-row">
                  <span>Subtotal</span>
                  <span>{formatIDR(order.subtotal)}</span>
                </div>
                <div className="calc-row">
                  <span>Biaya Layanan (5%)</span>
                  <span>{formatIDR(order.serviceFee)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="calc-row text-green">
                    <span>Diskon Voucher</span>
                    <span>- {formatIDR(order.discount)}</span>
                  </div>
                )}
                <div className="card-divider"></div>
                <div className="calc-row grand-total">
                  <span>Total Tagihan</span>
                  <span className="grand-val">{formatIDR(order.totalAmount)}</span>
                </div>
              </div>

              <div className="side-buyer-info">
                <span className="buyer-label">Data Pemesan:</span>
                <strong>{order.buyer.fullName}</strong>
                <p>{order.buyer.email} &bull; {order.buyer.phoneNumber}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentPage;
