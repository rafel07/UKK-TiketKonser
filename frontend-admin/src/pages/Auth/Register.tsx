import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Sparkles } from 'lucide-react';
import { animate, stagger } from 'animejs';
import { FloatingOrbs } from '../../components/Animated/FloatingOrbs';
import { validateRegisterForm, getPasswordStrength, type FieldErrors } from '../../utils/validators';
import './Auth.css';

export function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();

  const queryParams = new URLSearchParams(location.search);
  const redirectParam = queryParams.get('redirect');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStrength = getPasswordStrength(password);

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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const errors = validateRegisterForm(name, email, password);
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
      await register(name.trim(), email.trim(), password, phone.trim() || undefined);
      const loginUrl = redirectParam
        ? `/login?registered=1&redirect=${encodeURIComponent(redirectParam)}`
        : '/login?registered=1';
      navigate(loginUrl, { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Registrasi gagal. Silakan coba kembali.');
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
            'linear-gradient(135deg, rgba(10, 25, 47, 0.94) 0%, rgba(30, 58, 138, 0.88) 100%), url("https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=1600&auto=format&fit=crop")',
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
            <Sparkles size={12} /> REGISTRASI PEMBELI
          </span>
          <h1 style={{ fontSize: '2.6rem', fontWeight: 900, lineHeight: 1.15, marginBottom: 16 }}>
            Buat Akun untuk Mulai Memesan Tiket Konser.
          </h1>
          <p style={{ fontSize: '1.02rem', color: '#cbd5e1', lineHeight: 1.6, maxWidth: 480 }}>
            Setelah mendaftar, silakan masuk menggunakan akun Anda untuk melihat daftar artist, jadwal event, dan memesan tiket kategori pilihan Anda.
          </p>
        </div>
      </div>

      <div className="auth-form-wrapper">
        <div className="auth-card" style={{ background: '#ffffff', borderRadius: 24, boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-light)' }}>
          <Link to="/" className="concertix-brand mobile-brand" style={{ marginBottom: '1.5rem', alignItems: 'center' }}>
            <img src="/concertix-logo.png" alt="CONCERTIX" style={{ height: 34, width: 'auto', objectFit: 'contain' }} />
          </Link>

          <div className="auth-header">
            <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>Daftar Akun Concertix</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              Lengkapi data diri Anda untuk membuat akun pembeli
            </p>
          </div>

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

          <form className="auth-form" onSubmit={handleRegister} noValidate>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Nama Lengkap</label>
              <input
                type="text"
                className="form-control"
                placeholder="Masukkan nama lengkap"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                style={fieldErrors.name ? { borderColor: '#ef4444' } : undefined}
              />
              {fieldErrors.name && (
                <span style={{ display: 'block', color: '#ef4444', fontSize: '0.78rem', fontWeight: 600, marginTop: 4 }}>
                  {fieldErrors.name}
                </span>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Alamat Email</label>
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

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Nomor Telepon / WhatsApp</label>
              <input
                type="tel"
                className="form-control"
                placeholder="08xxxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                style={fieldErrors.password ? { borderColor: '#ef4444' } : undefined}
              />
              {password && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4, height: 4, marginBottom: 4 }}>
                    {[1, 2, 3].map((lvl) => (
                      <div
                        key={lvl}
                        style={{
                          flex: 1,
                          borderRadius: 4,
                          background: passwordStrength.score >= lvl ? passwordStrength.color : '#e2e8f0',
                          transition: 'background 0.25s ease',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: passwordStrength.color }}>
                    Kekuatan Password: {passwordStrength.label}
                  </span>
                </div>
              )}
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
              {isSubmitting ? 'Mendaftarkan Akun...' : 'Daftar Akun Sekarang'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 14, fontSize: '0.9rem', color: 'var(--text-body)' }}>
            Sudah memiliki akun?{' '}
            <Link to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'} style={{ color: 'var(--blue-700)', fontWeight: 800 }}>
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
