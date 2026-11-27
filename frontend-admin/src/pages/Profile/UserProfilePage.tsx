import { useAuth } from '../../context/AuthContext';
import { Mail, Phone, ShieldCheck, LogOut, Ticket } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function UserProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', padding: '3rem 1.25rem 5rem' }}>
      <div className="concertix-card" style={{ padding: '2.5rem', borderRadius: 24, background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--blue-700) 0%, var(--blue-950) 100%)',
              color: '#ffffff',
              fontSize: '2.2rem',
              fontWeight: 900,
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 8px 20px rgba(29, 78, 216, 0.3)',
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge badge-yellow">MEMBER RESMI CONCERTIX</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>&bull; Verified User</span>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
              {user?.name || 'Sobat Concertix'}
            </h1>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>
              ID: {user?.id || 'USR-101'} &bull; Role: <strong>{user?.role || 'USER'}</strong>
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
          <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 14 }}>
            <Mail size={22} color="var(--blue-700)" />
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email Terdaftar</div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1rem' }}>{user?.email || 'user@tixy.com'}</div>
            </div>
          </div>

          <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 14 }}>
            <Phone size={22} color="var(--blue-700)" />
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Nomor Handphone / WhatsApp</div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1rem' }}>{user?.phone || '081234567890'}</div>
            </div>
          </div>

          <div style={{ padding: '1.1rem', borderRadius: 14, background: 'var(--bg-card-muted)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 14 }}>
            <ShieldCheck size={22} color="#10b981" />
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Keamanan & Enkripsi Akun</div>
              <div style={{ fontWeight: 700, color: '#10b981', fontSize: '1rem' }}>Terverifikasi Bank & Midtrans Gateway</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)', flexWrap: 'wrap', gap: 12 }}>
          <Link to="/tickets" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Ticket size={18} /> Lihat Tiket Saya
          </Link>

          <button
            onClick={handleLogout}
            className="btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--danger-bg)',
              color: 'var(--danger)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              padding: '0.65rem 1.25rem',
              fontWeight: 700,
              borderRadius: 10,
            }}
          >
            <LogOut size={16} /> Keluar Akun
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserProfilePage;
