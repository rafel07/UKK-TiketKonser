import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import './Checkout.css';
import { useAuth } from '../../context/AuthContext';
import { concertApi, extractErrorMessage, formatDateTimeID, formatIDR } from '../../services/concertApi';

interface PendingBookingItem {
  categoryId: number;
  categoryName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface PendingBookingPayload {
  eventId: number;
  eventTitle: string;
  eventDate: string;
  location: string;
  city?: string | null;
  artistName?: string;
  posterImage?: string | null;
  items: PendingBookingItem[];
  totalAmount: number;
}

const PAYMENT_METHODS = [
  { id: 'QRIS', label: 'QRIS (Instant)' },
  { id: 'BCA_VA', label: 'BCA Virtual Account' },
  { id: 'MANDIRI_VA', label: 'Mandiri Virtual Account' },
  { id: 'BNI_VA', label: 'BNI Virtual Account' },
  { id: 'BRI_VA', label: 'BRI Virtual Account' },
  { id: 'GOPAY', label: 'GoPay / E-Wallet' },
];

export function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [bookingData] = useState<PendingBookingPayload | null>(() => {
    try {
      const stored = localStorage.getItem('concertix_current_booking');
      return stored ? (JSON.parse(stored) as PendingBookingPayload) : null;
    } catch {
      return null;
    }
  });

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  if (!bookingData || !bookingData.items || bookingData.items.length === 0) {
    return (
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center' }}>
        <div className="concertix-card" style={{ padding: '3rem', background: 'var(--bg-card)' }}>
          <h2 style={{ marginBottom: 8 }}>Belum Ada Tiket yang Dipilih</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Silakan pilih event dan kategori tiket terlebih dahulu dari halaman Home.
          </p>
          <Link to="/home" className="btn btn-primary">
            Kembali ke Home
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !email.trim()) {
      setErrorMsg('Nama lengkap dan email wajib diisi.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Harap setujui syarat dan ketentuan pemesanan.');
      return;
    }

    setIsSubmitting(true);
    try {
      const createdOrder = await concertApi.createOrder({
        items: bookingData.items.map((i) => ({
          ticketCategoryId: i.categoryId,
          quantity: i.quantity,
        })),
        buyerName: fullName.trim(),
        buyerEmail: email.trim(),
        buyerPhone: phone.trim(),
        paymentMethod,
      });

      localStorage.removeItem('concertix_current_booking');
      navigate(`/payment/${createdOrder.orderCode}`);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal membuat pesanan tiket'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '2rem 1.25rem 5rem' }}>
      <Link to={`/events/${bookingData.eventId}`} className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <ArrowLeft size={16} /> Kembali ke Detail Event
      </Link>

      <h1 style={{ fontSize: '2rem', fontWeight: 900, margin: '0 0 1.5rem' }}>Checkout Pemesanan Tiket</h1>

      {errorMsg && (
        <div className="concertix-card" style={{ padding: '0.9rem 1.25rem', marginBottom: 16, background: 'var(--danger-bg)', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="concertix-card" style={{ padding: '1.75rem', background: 'var(--bg-card)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '1.2rem', fontWeight: 800 }}>Data Pemegang Tiket</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  required
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Nomor Telepon / WhatsApp</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="08xxxxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="concertix-card" style={{ padding: '1.75rem', background: 'var(--bg-card)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '1.2rem', fontWeight: 800 }}>Metode Pembayaran</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 12,
                    border: paymentMethod === pm.id ? '2px solid var(--blue-700)' : '1px solid var(--border-light)',
                    background: paymentMethod === pm.id ? 'var(--blue-50)' : 'var(--bg-card-muted)',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  {pm.label}
                </button>
              ))}
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 18, fontSize: '0.88rem', color: 'var(--text-body)', cursor: 'pointer' }}>
              <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />
              Saya menyetujui syarat dan ketentuan pembelian tiket resmi Concertix.
            </label>
          </div>
        </div>

        <div className="concertix-card" style={{ padding: '1.75rem', background: 'var(--bg-card)' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: '1.2rem', fontWeight: 800 }}>Ringkasan Konser</h3>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border-light)', marginBottom: 14 }}>
            <img
              src={bookingData.posterImage || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=300&auto=format&fit=crop'}
              alt={bookingData.eventTitle}
              style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover' }}
            />
            <div>
              <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{bookingData.eventTitle}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <Calendar size={12} /> {formatDateTimeID(bookingData.eventDate)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <MapPin size={12} /> {bookingData.location}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {bookingData.items.map((item) => (
              <div key={item.categoryId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}>
                <span>
                  {item.categoryName} ({item.quantity}x)
                </span>
                <strong>{formatIDR(item.subtotal)}</strong>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1.5px solid var(--border-light)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontWeight: 800 }}>Total Pembayaran</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--blue-700)' }}>
              {formatIDR(bookingData.totalAmount)}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.9rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            {isSubmitting ? 'Membuat Pesanan...' : 'Buat Pesanan & Lanjut Bayar'} <ArrowRight size={17} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={15} color="#10b981" /> Kuota tiket ditahan otomatis selama 15 menit
          </div>
        </div>
      </form>
    </div>
  );
}

export default Checkout;
