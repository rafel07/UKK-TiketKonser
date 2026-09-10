import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Shield, UserCheck, User } from 'lucide-react';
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
      // Priority Redirect (Requirements #46, #47)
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
      <div className="auth-split-image">
        <Link to="/" className="brand-logo auth-brand auth-brand-dark">
          <span className="kios">Ti<span className="brand-x">x</span>Y</span>
        </Link>
        <div className="auth-quote">
          <h1>Satu Tiket,<br/>Berjuta Memori.</h1>
          <p>Dapatkan akses instan ke berbagai konser, festival, dan atraksi terbaik di Indonesia. Mulai petualangan seru Anda sekarang juga!</p>
        </div>
      </div>
      
      <div className="auth-form-wrapper">
        <div className="auth-card">
          <Link to="/" className="brand-logo mobile-brand auth-brand auth-brand-light">
            <span className="kios">Ti<span className="brand-x">x</span>Y</span>
          </Link>

          <div className="auth-header">
            <h2>Selamat Datang Kembali</h2>
            <p>
              {redirectParam 
                ? `Login diperlukan untuk mengakses: ${redirectParam}`
                : 'Masuk ke akun Anda untuk melanjutkan'}
            </p>
          </div>

          {errorMsg && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#ef4444',
              fontSize: '0.88rem',
              marginBottom: 16,
            }}>
              <AlertCircle size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control bg-light"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control bg-light"
                placeholder="Masukkan password Anda"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <div className="flex justify-between items-center mb-4">
              <label className="checkbox-label">
                <input type="checkbox" defaultChecked /> Ingat saya
              </label>
              <a href="#" className="text-info" style={{ fontSize: '0.88rem' }}>Lupa password?</a>
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-warning w-100 mb-4 mt-2"
              style={{ fontWeight: 800, padding: '0.8rem' }}
            >
              {isSubmitting ? 'Memproses Login...' : 'Masuk ke Akun'}
            </button>
          </form>

          {/* Quick Demo Fill Buttons for effortless testing */}
          <div style={{
            marginTop: '1.25rem',
            padding: '14px',
            borderRadius: 14,
            background: 'rgba(0,0,0,0.03)',
            border: '1px dashed rgba(0,0,0,0.15)',
          }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, textAlign: 'center' }}>
              ⚡ Cepat Uji Peran (1-Click Test)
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
                  padding: '6px 4px',
                  borderRadius: 8,
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  background: 'rgba(59, 130, 246, 0.08)',
                  color: '#2563eb',
                  fontSize: '0.72rem',
                  fontWeight: 700,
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
                  padding: '6px 4px',
                  borderRadius: 8,
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  background: 'rgba(16, 185, 129, 0.08)',
                  color: '#059669',
                  fontSize: '0.72rem',
                  fontWeight: 700,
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
                  padding: '6px 4px',
                  borderRadius: 8,
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  background: 'rgba(245, 158, 11, 0.08)',
                  color: '#d97706',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Shield size={14} />
                <span>ADMIN</span>
              </button>
            </div>
          </div>

          <p className="text-center text-dark mt-4" style={{ fontSize: '0.92rem' }}>
            Belum punya akun? <Link to="/register" className="text-warning font-bold">Daftar sekarang</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
