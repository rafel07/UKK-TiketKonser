import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, type UserRole } from '../../context/AuthContext';
import { ForbiddenPage } from './ForbiddenPage';

interface ProtectedRouteProps {
  children?: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            border: '4px solid rgba(253, 184, 39, 0.2)',
            borderTopColor: '#FDB827',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <p style={{ color: '#64748b', fontSize: '0.95rem', fontWeight: 600 }}>
          Memverifikasi sesi...
        </p>
      </div>
    );
  }

  if (!user) {
    const redirectUrl = `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`;
    return <Navigate to={redirectUrl} replace />;
  }

  if (allowedRoles) {
    const hasAccess =
      allowedRoles.includes(user.role) ||
      (user.role === 'SUPERADMIN' && allowedRoles.includes('ADMIN'));

    if (!hasAccess) {
      return (
        <ForbiddenPage
          message={`Peran Anda adalah ${user.role}. Halaman ini hanya dapat diakses oleh: ${allowedRoles.join(', ')}.`}
        />
      );
    }
  }

  return children ? <>{children}</> : null;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isLoading, redirectUserByRole } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (user) {
    const searchParams = new URLSearchParams(location.search);
    const redirectParam = searchParams.get('redirect');
    const target = redirectUserByRole(user, redirectParam);
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
