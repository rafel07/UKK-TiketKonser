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
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div className="glass-card" style={{ padding: '2.5rem 2rem', borderRadius: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FDB827 0%, #f59e0b 100%)',
            color: '#0f172a',
            fontSize: '2rem',
            fontWeight: 800,
            display: 'grid',
            placeItems: 'center',
          }}>
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0 0 6px 0' }}>{user?.name || 'User TixY'}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="badge" style={{ background: 'rgba(253, 184, 39, 0.15)', color: '#FDB827', fontWeight: 700 }}>
                ROLE: {user?.role || 'USER'}
              </span>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>• Akun Terverifikasi</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2rem' }}>
          <div style={{ padding: '1rem', borderRadius: 14, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Mail size={20} color="#94a3b8" />
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Email Terdaftar</div>
              <div style={{ fontWeight: 600, color: '#fff' }}>{user?.email || '-'}</div>
            </div>
          </div>

          <div style={{ padding: '1rem', borderRadius: 14, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Phone size={20} color="#94a3b8" />
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Nomor Telepon</div>
              <div style={{ fontWeight: 600, color: '#fff' }}>{user?.phone || '081234567890'}</div>
            </div>
          </div>

          <div style={{ padding: '1rem', borderRadius: 14, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={20} color="#10b981" />
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Status Hak Akses</div>
              <div style={{ fontWeight: 600, color: '#10b981' }}>Customer Platform (Reguler User)</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', gap: 12 }}>
          <Link to="/tickets" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Ticket size={18} /> My Tickets
          </Link>

          <button
            onClick={handleLogout}
            className="btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              padding: '0.75rem 1.5rem',
              fontWeight: 700,
              cursor: 'pointer',
              borderRadius: 10,
            }}
          >
            <LogOut size={18} /> Logout dari Akun
          </button>
        </div>
      </div>
    </div>
  );
}
