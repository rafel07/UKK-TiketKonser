import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { animate, stagger } from 'animejs';
import { FloatingOrbs } from '../../components/Animated/FloatingOrbs';
import { validateLoginForm, type FieldErrors } from '../../utils/validators';
import './Auth.css';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, redirectUserByRole } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const queryParams = new URLSearchParams(location.search);
  const redirectParam = queryParams.get('redirect');
  const justRegistered = queryParams.get('registered') === '1';

  useEffect(() => {
    animate('.auth-card', {
      opacity: [0, 1],
      translateY: [24, 0],
      scale: [0.97, 1],
      duration: 650,
      ease: 'outBack(1.3)',
    });

    animate('.auth-header, .auth-form .form-group, .auth-form button', {
      opacity: [0, 1],
      translateY: [14, 0],
      delay: stagger(70, { start: 120 }),
      duration: 500,
      ease: 'outQuad',
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const errors = validateLoginForm(email, password);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      animate('.auth-card', {
        translateX: [-8, 8, -5, 5, 0],
        duration: 400,
        ease: 'outQuad',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      const targetRoute = redirectUserByRole(user, redirectParam);
      navigate(targetRoute, { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Login gagal. Silakan periksa email dan password Anda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div
        className="auth-split-image"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background:
            'linear-gradient(135deg, rgba(10, 25, 47, 0.94) 0%, rgba(30, 58, 138, 0.88) 100%), url("https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1600&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <FloatingOrbs />
        <Link
          to="/"
          className="concertix-brand"
          style={{ position: 'relative', zIndex: 2, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 12 }}
        >
          <img src="/concertix-icon.png" alt="CONCERTIX" style={{ height: 42, width: 'auto', objectFit: 'contain', display: 'block' }} />
          <span style={{ fontSize: '1.75rem', fontWeight: 900, letterSpacing: '-0.02em', color: '#ffffff' }}>
            CONCERT<span style={{ color: '#38bdf8' }}>IX</span>
          </span>
        </Link>
        <div className="auth-quote" style={{ position: 'relative', zIndex: 2 }}>
          <span className="badge badge-yellow" style={{ marginBottom: 12, display: 'inline-flex' }}>
            <Sparkles size={12} /> PORTAL TIKET RESMI
          </span>
          <h1 style={{ fontSize: '2.6rem', fontWeight: 900, lineHeight: 1.15, marginBottom: 16 }}>
            Masuk dan Amankan Tiket Konser Impianmu.
          </h1>
          <p style={{ fontSize: '1.02rem', color: '#cbd5e1', lineHeight: 1.6, maxWidth: 480 }}>
            Login sebagai pembeli untuk melihat artist dan konser terbaru di halaman Home, atau login sebagai Admin / Superadmin untuk mengelola sistem.
          </p>
        </div>
      </div>

      <div className="auth-form-wrapper">
        <div className="auth-card" style={{ background: '#ffffff', borderRadius: 24, boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-light)' }}>
          <Link to="/" className="concertix-brand mobile-brand" style={{ marginBottom: '1.5rem', alignItems: 'center' }}>
            <img src="/concertix-logo.png" alt="CONCERTIX" style={{ height: 34, width: 'auto', objectFit: 'contain' }} />
          </Link>

          <div className="auth-header">
            <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>Masuk ke Akun</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              Masukkan email dan password yang sudah terdaftar
            </p>
          </div>

          {justRegistered && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--success-bg)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: 'var(--success)',
                fontSize: '0.88rem',
                fontWeight: 600,
                marginBottom: 16,
              }}
            >
              <CheckCircle2 size={18} />
              <span>Registrasi berhasil! Silakan login untuk melanjutkan ke halaman Home.</span>
            </div>
          )}

          {errorMsg && (
            <div
              style={{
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
              }}
            >
              <AlertCircle size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                style={fieldErrors.email ? { borderColor: '#ef4444' } : undefined}
              />
              {fieldErrors.email && (
                <span style={{ display: 'block', color: '#ef4444', fontSize: '0.78rem', fontWeight: 600, marginTop: 4 }}>
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Masukkan password Anda"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                style={fieldErrors.password ? { borderColor: '#ef4444' } : undefined}
              />
              {fieldErrors.password && (
                <span style={{ display: 'block', color: '#ef4444', fontSize: '0.78rem', fontWeight: 600, marginTop: 4 }}>
                  {fieldErrors.password}
                </span>
              )}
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

          <div style={{ textAlign: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              Belum punya akun pembeli?
            </p>
            <Link
              to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
              className="btn btn-outline"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                padding: '0.75rem',
                fontWeight: 700,
                fontSize: '0.95rem',
                borderRadius: 12,
                textDecoration: 'none',
              }}
            >
              Daftar Akun Sekarang
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
