import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Shield, UserCheck, User, Sparkles } from 'lucide-react';
import './Auth.css';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, redirectUserByRole } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Ambil intent redirect dari URL query (?redirect=...)
  const queryParams = new URLSearchParams(location.search);
  const redirectParam = queryParams.get('redirect');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const user = await login(email, password);
      const targetRoute = redirectUserByRole(user, redirectParam);
      navigate(targetRoute, { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Login gagal. Silakan periksa email dan password Anda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillQuickDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg(null);
  };

  return (
    <div className="auth-container">
      <div className="auth-split-image" style={{ background: 'linear-gradient(135deg, rgba(10, 25, 47, 0.94) 0%, rgba(30, 58, 138, 0.88) 100%), url("https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1600&auto=format&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center' }}>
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
            <Sparkles size={12} /> SATU TIKET RESMI
          </span>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 900, lineHeight: 1.15, marginBottom: 16 }}>
            Berjuta Memori Tak Terlupakan.
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#cbd5e1', lineHeight: 1.6, maxWidth: 480 }}>
            Dapatkan akses instan ke berbagai konser internasional, festival musik tanah air, dan panggung eksklusif di Indonesia.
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
            <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>Selamat Datang Kembali</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              {redirectParam 
                ? `Login diperlukan untuk mengakses: ${redirectParam}`
                : 'Masuk ke akun Anda untuk melanjutkan pemesanan tiket'}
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

          <form className="auth-form" onSubmit={handleLogin}>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Masukkan password Anda"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-body)', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked /> Ingat saya
              </label>
              <a href="#" style={{ fontSize: '0.85rem', color: 'var(--blue-700)', fontWeight: 600 }}>Lupa password?</a>
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem', fontWeight: 800, fontSize: '1rem', marginBottom: 16 }}
            >
              {isSubmitting ? 'Memproses Login...' : 'Masuk ke Akun'}
            </button>
          </form>

          {/* Quick Demo Fill Buttons for effortless testing */}
          <div style={{
            marginTop: '1.25rem',
            padding: '14px',
            borderRadius: 14,
            background: 'var(--bg-card-muted)',
            border: '1px dashed var(--border-light)',
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, textAlign: 'center' }}>
              ⚡ Uji Peran Akun Cepat (1-Click Test)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              <button
                type="button"
                onClick={() => fillQuickDemo('user@tixy.com', 'user123')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  padding: '8px 4px',
                  borderRadius: 8,
                  border: '1px solid var(--blue-200)',
                  background: 'var(--blue-50)',
                  color: 'var(--blue-700)',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                <User size={14} />
                <span>USER</span>
              </button>

              <button
                type="button"
                onClick={() => fillQuickDemo('petugas@tixy.com', 'petugas123')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  padding: '8px 4px',
                  borderRadius: 8,
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  background: 'var(--success-bg)',
                  color: 'var(--success)',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                <UserCheck size={14} />
                <span>PETUGAS</span>
              </button>

              <button
                type="button"
                onClick={() => fillQuickDemo('admin@tixy.com', 'admin123')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  padding: '8px 4px',
                  borderRadius: 8,
                  border: '1px solid var(--yellow-400)',
                  background: 'var(--yellow-100)',
                  color: '#0f172a',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                <Shield size={14} />
                <span>ADMIN</span>
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem', color: 'var(--text-body)' }}>
            Belum punya akun? <Link to="/register" style={{ color: 'var(--blue-700)', fontWeight: 800 }}>Daftar sekarang</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
