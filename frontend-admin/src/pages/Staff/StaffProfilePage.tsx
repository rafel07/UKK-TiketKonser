import { useAuth } from '../../context/AuthContext';
import { Mail, Phone, ShieldCheck, LogOut, QrCode } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function StaffProfilePage() {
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
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#fff',
            fontSize: '2rem',
            fontWeight: 800,
            display: 'grid',
            placeItems: 'center',
          }}>
            {user?.name?.charAt(0) || 'P'}
          </div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0 0 6px 0' }}>{user?.name || 'Petugas TixY'}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700 }}>
                ROLE: PETUGAS OPERASIONAL
              </span>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>• ID: STF-{user?.id || '201'}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2rem' }}>
          <div style={{ padding: '1rem', borderRadius: 14, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Mail size={20} color="#94a3b8" />
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Email Dinas Petugas</div>
              <div style={{ fontWeight: 600, color: '#fff' }}>{user?.email || 'petugas@tixy.com'}</div>
            </div>
          </div>

          <div style={{ padding: '1rem', borderRadius: 14, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Phone size={20} color="#94a3b8" />
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Nomor Telepon Operasional</div>
              <div style={{ fontWeight: 600, color: '#fff' }}>{user?.phone || '082198765432'}</div>
            </div>
          </div>

          <div style={{ padding: '1rem', borderRadius: 14, background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={20} color="#FDB827" />
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Wewenang Sistem</div>
              <div style={{ fontWeight: 600, color: '#FDB827' }}>Validasi QR Code & Check-in Lapangan (Gate/Wristband)</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', gap: 12 }}>
          <Link to="/staff/checkin" className="btn btn-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
            <QrCode size={18} /> Buka Scanner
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
            <LogOut size={18} /> Logout Petugas
          </button>
        </div>
      </div>
    </div>
  );
}
