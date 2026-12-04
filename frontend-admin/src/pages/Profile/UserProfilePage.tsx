import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Phone, ShieldCheck, LogOut, Ticket, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { concertApi, extractErrorMessage } from '../../services/concertApi';

export function UserProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      await concertApi.updateMyProfile({ name, phone });
      await refreshUser();
      setSavedMsg('Profil berhasil diperbarui.');
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memperbarui profil'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', padding: '3rem 1.25rem 5rem' }}>
      <div className="concertix-card" style={{ padding: '2.25rem', borderRadius: 24, background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--blue-700) 0%, var(--blue-950) 100%)',
              color: '#ffffff',
              fontSize: '2rem',
              fontWeight: 900,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <span className="badge badge-yellow" style={{ marginBottom: 6 }}>
              {user?.role || 'USER'}
            </span>
            <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
              {user?.name}
            </h1>
            <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: '0.9rem' }}>
              {user?.email}
            </p>
          </div>
        </div>

        {savedMsg && (
          <div style={{ padding: '0.8rem 1rem', borderRadius: 10, background: 'var(--success-bg)', color: 'var(--success)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <CheckCircle2 size={17} /> {savedMsg}
          </div>
        )}

        {errorMsg && (
          <div style={{ padding: '0.8rem 1rem', borderRadius: 10, background: 'var(--danger-bg)', color: 'var(--danger)', marginBottom: 16, fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'grid', gap: 14, marginBottom: '2rem' }}>
          <div>
            <label className="form-label">Nama Lengkap</label>
            <input type="text" required className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <label className="form-label">Email</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.75rem 1rem', borderRadius: 10, background: 'var(--bg-card-muted)', color: 'var(--text-muted)' }}>
              <Mail size={16} /> <span>{user?.email}</span>
            </div>
          </div>

          <div>
            <label className="form-label">Nomor Telepon / WhatsApp</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Phone size={16} color="var(--blue-700)" />
              <input type="tel" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.8rem 1rem', borderRadius: 10, background: 'var(--bg-card-muted)' }}>
            <ShieldCheck size={18} color="#10b981" />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Akun terhubung langsung dengan database MySQL</span>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }} disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)', flexWrap: 'wrap', gap: 12 }}>
          {user?.role === 'USER' ? (
            <Link to="/tickets" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Ticket size={18} /> Lihat Tiket Saya
            </Link>
          ) : (
            <Link to="/admin" className="btn btn-secondary">
              Kembali ke Panel Admin
            </Link>
          )}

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
