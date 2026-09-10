import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const formatMoney = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export function PaymentPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'PENDING' | 'PAID' | 'FAILED'>('PENDING');

  const amount = useMemo(() => 3200000, []);

  const handleSuccess = () => {
    setStatus('PAID');
    navigate(`/payment/success/${orderId ?? 'ORD-2026001'}`);
  };

  const handleFailed = () => {
    setStatus('FAILED');
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="glass-card" style={{ textAlign: 'center' }}>
        <h2 style={{ marginBottom: 12 }}>Pembayaran</h2>
        <div style={{ color: '#cbd5e1', marginBottom: 18 }}>Order #{orderId ?? 'ORD-2026001'}</div>

        <div style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Event</span><strong>AMMARUL VS JEKA</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Ticket</span><strong>VIP + Festival</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total</span><strong>{formatMoney(amount)}</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Metode</span><strong>QRIS</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Status</span><strong>{status}</strong></div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
          <button className="btn btn-primary" onClick={handleSuccess}>Simulasikan Pembayaran Berhasil</button>
          <button className="btn btn-secondary" onClick={handleFailed}>Simulasikan Pembayaran Gagal</button>
        </div>
      </div>
    </div>
  );
}
