import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

export function Login() {
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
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
          <p>Dapatkan akses instan ke berbagai konser, festival, dan atraksi terbaik di Indonesia. Mulai petualangan seru Anda sekarang juga!</p>
        </div>
      </div>
      
      <div className="auth-form-wrapper">
        <div className="auth-card">
          <Link to="/" className="brand-logo mobile-brand" style={{ color: 'var(--bg-secondary)' }}>
            <span style={{ color: 'var(--bg-secondary)' }}>Gerr</span><span className="tix">Tiket</span>
          </Link>

          <div className="auth-header">
            <h2>Selamat Datang Kembali</h2>
            <p>Masuk ke akun Anda untuk melanjutkan</p>
          </div>

          <form className="auth-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control bg-light" placeholder="nama@email.com" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-control bg-light" placeholder="Masukkan password Anda" required />
            </div>
            
            <div className="flex justify-between items-center mb-4">
              <label className="checkbox-label">
                <input type="checkbox" /> Ingat saya
              </label>
              <a href="#" className="text-info">Lupa password?</a>
            </div>
            
            <button type="submit" className="btn btn-warning w-100 mb-4 mt-4">Masuk ke Akun</button>
          </form>

          <p className="text-center text-dark" style={{ fontSize: '0.95rem' }}>
            Belum punya akun? <Link to="/register" className="text-warning font-bold">Daftar sekarang</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
