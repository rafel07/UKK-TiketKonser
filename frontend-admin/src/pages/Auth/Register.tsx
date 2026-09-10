import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle } from 'lucide-react';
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
      // Register publik secara mutlak hanya membuat akun USER (Requirement #37, #39)
      await register(name, email, password);
      // Auto login -> redirect ke dashboard USER
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Registrasi gagal. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-split-image">
        <Link to="/" className="brand-logo auth-brand auth-brand-dark">
          <span className="kios">Ti<span className="brand-x">x</span>Y</span>
        </Link>
        <div className="auth-quote">
          <h1>Satu Tiket,<br/>Berjuta Memori.</h1>
          <p>Bergabunglah dengan ribuan pengguna lainnya dan mulailah perjalanan hiburan Anda hari ini. Proses mudah, cepat, dan aman!</p>
        </div>
      </div>
      
      <div className="auth-form-wrapper">
        <div className="auth-card">
          <Link to="/" className="brand-logo mobile-brand auth-brand auth-brand-light">
            <span className="kios">Ti<span className="brand-x">x</span>Y</span>
          </Link>

          <div className="auth-header">
            <h2>Buat Akun Baru</h2>
            <p>Daftar untuk mulai membeli tiket event</p>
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

          <form className="auth-form" onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Nama Lengkap</label>
              <input
                type="text"
                className="form-control bg-light"
                placeholder="Masukkan nama Anda"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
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
                placeholder="Buat password (min. 6 karakter)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(59, 130, 246, 0.08)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              color: '#2563eb',
              fontSize: '0.82rem',
              marginBottom: '1rem',
            }}>
              ℹ️ Pendaftaran publik ini akan membuat akun pelanggan dengan <strong>Role: USER</strong>.
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-warning w-100 mb-4 mt-2"
              style={{ fontWeight: 800, padding: '0.8rem' }}
            >
              {isSubmitting ? 'Mendaftarkan Akun...' : 'Buat Akun Sekarang'}
            </button>
          </form>

          <p className="text-center text-dark" style={{ fontSize: '0.92rem' }}>
            Sudah punya akun? <Link to="/login" className="text-warning font-bold">Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
