import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

export function Register() {
  const navigate = useNavigate();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/');
  };

  return (
    <div className="auth-container">
      <div className="auth-split-image">
        <Link to="/" className="brand-logo" style={{ color: 'white' }}>
          <span className="kios" style={{ color: 'white' }}>Gerr</span><span className="tix" style={{ color: 'var(--warning)' }}>Tiket</span>
        </Link>
        <div className="auth-quote">
          <h1>Satu Tiket,<br/>Berjuta Memori.</h1>
          <p>Bergabunglah dengan ribuan pengguna lainnya dan mulailah perjalanan hiburan Anda hari ini. Proses mudah, cepat, dan aman!</p>
        </div>
      </div>
      
      <div className="auth-form-wrapper">
        <div className="auth-card">
          <Link to="/" className="brand-logo mobile-brand" style={{ color: 'var(--bg-secondary)' }}>
            <span style={{ color: 'var(--bg-secondary)' }}>Gerr</span><span className="tix">Tiket</span>
          </Link>

          <div className="auth-header">
            <h2>Buat Akun Baru</h2>
            <p>Daftar untuk mulai membeli tiket event</p>
          </div>

          <form className="auth-form" onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Nama Lengkap</label>
              <input type="text" className="form-control bg-light" placeholder="Masukkan nama Anda" required />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control bg-light" placeholder="nama@email.com" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-control bg-light" placeholder="Buat password (min. 8 karakter)" required />
            </div>
            
            <button type="submit" className="btn btn-warning w-100 mb-4 mt-4">Buat Akun Sekarang</button>
          </form>

          <p className="text-center text-dark" style={{ fontSize: '0.95rem' }}>
            Sudah punya akun? <Link to="/login" className="text-warning font-bold">Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
