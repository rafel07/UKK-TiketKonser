import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ForbiddenPage({ message }: { message?: string }) {
  const { user, redirectUserByRole } = useAuth();
  const targetDashboard = redirectUserByRole(user);

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
    }}>
      <div className="glass-card" style={{
        maxWidth: 520,
        width: '100%',
        textAlign: 'center',
        padding: '2.5rem 2rem',
        borderRadius: 20,
        border: '1px solid rgba(239, 68, 68, 0.3)',
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
      }}>
        <div style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          background: 'rgba(239, 68, 68, 0.15)',
          color: '#ef4444',
          display: 'grid',
          placeItems: 'center',
          margin: '0 auto 1.5rem',
        }}>
          <ShieldAlert size={36} />
        </div>

        <div style={{
          display: 'inline-block',
          padding: '4px 12px',
          borderRadius: 999,
          background: 'rgba(239, 68, 68, 0.2)',
          color: '#f87171',
          fontSize: '0.85rem',
          fontWeight: 700,
          marginBottom: '1rem',
          letterSpacing: 1,
        }}>
          403 FORBIDDEN
        </div>

        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem', color: '#fff' }}>
          Akses Dibatasi
        </h1>

        <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          {message || (user
            ? `Akun Anda memiliki peran "${user.role}" dan tidak memiliki izin untuk membuka halaman ini.`
            : 'Anda tidak memiliki hak akses untuk membuka halaman ini. Silakan login dengan akun yang memiliki wewenang.')}
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to={targetDashboard}
            className="btn btn-warning"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.75rem 1.5rem', fontWeight: 700 }}
          >
            <Home size={18} />
            Kembali ke Dashboard
          </Link>
          
          <Link
            to="/"
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.75rem 1.25rem' }}
          >
            <ArrowLeft size={18} />
            Halaman Utama
          </Link>
        </div>
      </div>
    </div>
  );
}
