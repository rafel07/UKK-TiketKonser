import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Sparkles } from 'lucide-react';
import './Auth.css';

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      await register(name, email, password);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Registrasi gagal. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-split-image" style={{ background: 'linear-gradient(135deg, rgba(10, 25, 47, 0.94) 0%, rgba(30, 58, 138, 0.88) 100%), url("https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=1600&auto=format&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <Link to="/" className="artatix-brand" style={{ textDecoration: 'none' }}>
          <div className="brand-symbol" style={{ width: 44, height: 44, background: 'var(--yellow-400)' }}>
            <span className="symbol-star" style={{ color: '#0f172a', fontSize: '1.4rem' }}>★</span>
          </div>
          <div className="brand-text-wrap">
            <span className="brand-title" style={{ color: '#ffffff', fontSize: '1.8rem' }}>ARTATIX</span>
            <span className="brand-subtitle" style={{ color: 'var(--yellow-400)' }}>PREMIUM TICKETING</span>
          </div>
        </Link>
        <div className="auth-quote">
          <span className="badge badge-yellow" style={{ marginBottom: 12, display: 'inline-flex' }}>
            <Sparkles size={12} /> PROMO MEMBER BARU
          </span>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 900, lineHeight: 1.15, marginBottom: 16 }}>
            Dapatkan Voucher Diskon Rp 100.000.
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#cbd5e1', lineHeight: 1.6, maxWidth: 480 }}>
            Bergabunglah dengan ratusan ribu penonton konser di Artatix. Nikmati kemudahan pembelian tiket, verifikasi instan, dan tiket bergaransi 100% resmi.
          </p>
        </div>
      </div>
      
      <div className="auth-form-wrapper">
        <div className="auth-card" style={{ background: '#ffffff', borderRadius: 24, boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-light)' }}>
          <Link to="/" className="artatix-brand mobile-brand" style={{ marginBottom: '1.5rem', display: 'flex' }}>
            <div className="brand-symbol">
              <span className="symbol-star">★</span>
            </div>
            <div className="brand-text-wrap">
              <span className="brand-title">ARTATIX</span>
              <span className="brand-subtitle">TICKETING</span>
            </div>
          </Link>

          <div className="auth-header">
            <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>Buat Akun Artatix</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              Daftar gratis untuk mulai membeli tiket konser dan festival favorit
            </p>
          </div>

          {errorMsg && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--danger-bg)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: 'var(--danger)',
              fontSize: '0.88rem',
              marginBottom: 16,
            }}>
              <AlertCircle size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleRegister}>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Nama Lengkap (Sesuai KTP)</label>
              <input
                type="text"
                className="form-control"
                placeholder="Masukkan nama lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Alamat Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem', fontWeight: 800, fontSize: '1rem', marginBottom: 16 }}
            >
              {isSubmitting ? 'Mendaftarkan Akun...' : 'Daftar Akun Sekarang'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 14, fontSize: '0.9rem', color: 'var(--text-body)' }}>
            Sudah memiliki akun? <Link to="/login" style={{ color: 'var(--blue-700)', fontWeight: 800 }}>Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
