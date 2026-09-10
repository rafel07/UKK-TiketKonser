import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const formatMoney = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

const MOCK_ORDER = {
  event: 'AMMARUL VS JEKA - COMBAT SHOWBIZ 2026',
  venue: 'Tennis Indoor Senayan, Jakarta',
  date: '29 Agustus 2026',
  tickets: [
    { name: 'VIP', price: 2500000, quantity: 1 },
    { name: 'Festival', price: 350000, quantity: 2 },
  ],
};

export function Checkout() {
  const navigate = useNavigate();
  const [voucherCode, setVoucherCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('QRIS');

  const subtotal = MOCK_ORDER.tickets.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const serviceFee = 120000;
  const discount = voucherCode ? 100000 : 0;
  const total = subtotal + serviceFee - discount;

  const handlePlaceOrder = () => {
    navigate('/payment/ORD-2026001');
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h2 style={{ marginBottom: 24 }}>Checkout</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.5rem' }}>
        <div className="glass-card">
          <h3>Data Pemesan</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
            <div><label className="form-label">Nama Lengkap</label><input className="form-control" defaultValue="Rafi Nurdin" /></div>
            <div><label className="form-label">Email</label><input className="form-control" defaultValue="rafi@email.com" /></div>
            <div><label className="form-label">Nomor HP</label><input className="form-control" defaultValue="081234567890" /></div>
          </div>

          <h3 style={{ marginTop: 28 }}>Data Pemegang Tiket</h3>
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            <input className="form-control" defaultValue="Rafi Nurdin" />
            <input className="form-control" defaultValue="rafi@email.com" />
            <input className="form-control" defaultValue="081234567890" />
          </div>

          <h3 style={{ marginTop: 28 }}>Promo</h3>
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <input className="form-control" placeholder="Masukkan voucher" value={voucherCode} onChange={(e) => setVoucherCode(e.target.value)} />
            <button className="btn btn-secondary">Gunakan</button>
          </div>

          <h3 style={{ marginTop: 28 }}>Metode Pembayaran</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12, marginTop: 12 }}>
            {['QRIS', 'Virtual Account', 'E-Wallet', 'Debit/Credit Card'].map((method) => (
              <label key={method} style={{ border: paymentMethod === method ? '1px solid #FDB827' : '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '0.9rem 1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="radio" name="paymentMethod" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} />
                {method}
              </label>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ height: 'fit-content' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <img src="https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=200&auto=format&fit=crop" alt="event" style={{ width: 72, height: 72, borderRadius: 12, objectFit: 'cover' }} />
            <div>
              <h4>{MOCK_ORDER.event}</h4>
              <div style={{ color: '#cbd5e1', fontSize: 13 }}>{MOCK_ORDER.date}</div>
              <div style={{ color: '#cbd5e1', fontSize: 13 }}>{MOCK_ORDER.venue}</div>
            </div>
          </div>

          <div style={{ marginTop: 20, display: 'grid', gap: 10 }}>
            {MOCK_ORDER.tickets.map((ticket) => (
              <div key={ticket.name} style={{ display: 'flex', justifyContent: 'space-between', color: '#e2e8f0' }}>
                <span>{ticket.name} x {ticket.quantity}</span>
                <strong>{formatMoney(ticket.price * ticket.quantity)}</strong>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 18, paddingTop: 18, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><span>- {formatMoney(discount)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Service fee</span><span>{formatMoney(serviceFee)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700 }}><span>Total</span><span>{formatMoney(total)}</span></div>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={handlePlaceOrder}>Bayar Sekarang</button>
        </div>
      </div>
    </div>
  );
}
