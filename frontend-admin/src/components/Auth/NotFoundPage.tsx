import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function NotFoundPage() {
  const { user, redirectUserByRole } = useAuth();
  const targetDashboard = redirectUserByRole(user);

  return (
    <div style={{
      minHeight: '75vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      textAlign: 'center',
    }}>
      <div className="glass-card" style={{ maxWidth: 500, padding: '3rem 2rem', borderRadius: 20 }}>
        <div style={{ fontSize: '4rem', fontWeight: 900, color: '#FDB827', marginBottom: 12 }}>
          404
        </div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 10 }}>
          Halaman Tidak Ditemukan
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: 24 }}>
          Maaf, halaman yang Anda cari tidak tersedia atau alamat URL telah dipindahkan.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link to={targetDashboard} className="btn btn-warning" style={{ fontWeight: 700 }}>
            <Home size={16} /> Ke Dashboard
          </Link>
          <Link to="/landingpage" className="btn btn-secondary">
            <ArrowLeft size={16} /> Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
