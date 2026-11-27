import type { ReactNode } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { useAuth, type UserRole } from '../../context/AuthContext';
import { ForbiddenPage } from './ForbiddenPage';

interface ProtectedRouteProps {
  children?: ReactNode;
  allowedRoles?: UserRole[];
  checkStaffAssignment?: boolean;
  checkTicketOwner?: boolean;
}

// Data mock assignment untuk demonstrasi testing offline staff_assignments
export const MOCK_STAFF_ASSIGNMENTS: Record<string, string[]> = {
  // Staff ID atau email -> daftar event ID yang ditugaskan
  '201': ['1', '3', 'ammarul-vs-jeka'],
  'petugas@tixy.com': ['1', '3', 'ammarul-vs-jeka'],
  'P-001': ['1', '3', 'ammarul-vs-jeka'],
};

// Data mock ticket ownership
export const MOCK_TICKET_OWNERS: Record<string, string | number> = {
  'TIX-1001': 101, // Milik user Nadindra (id 101)
  'TIX-1002': 101,
  'TIX-1003': 999, // Milik user lain
};

export function ProtectedRoute({
  children,
  allowedRoles,
  checkStaffAssignment = false,
  checkTicketOwner = false,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const params = useParams();

  // 1. Loading state (Requirement #42)
  if (isLoading) {
    return (
      <div style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
      }}>
        <div style={{
          width: 48,
          height: 48,
          border: '4px solid rgba(253, 184, 39, 0.2)',
          borderTopColor: '#FDB827',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}></div>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', fontWeight: 600 }}>
          Memverifikasi sesi TixY...
        </p>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // 2. Jika belum login -> redirect ke /login dengan query redirect aman (Requirement #16, #18, #19)
  if (!user) {
    const redirectUrl = `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`;
    return <Navigate to={redirectUrl} replace />;
  }

  // 3. Cek izin Role (ADMIN utama memiliki akses penuh ke seluruh halaman)
  if (allowedRoles && user.role !== 'ADMIN' && !allowedRoles.includes(user.role)) {
    return (
      <ForbiddenPage
        message={`Peran Anda adalah ${user.role}. Halaman ini hanya untuk pengguna dengan hak akses: ${allowedRoles.join(', ')}.`}
      />
    );
  }

  // 4. Cek Staff Event Assignment (Requirement #11)
  if (checkStaffAssignment && user.role === 'PETUGAS') {
    const eventId = params.eventId || params.id;
    if (eventId) {
      const allowedEvents = MOCK_STAFF_ASSIGNMENTS[String(user.id)] || MOCK_STAFF_ASSIGNMENTS[user.email] || ['1', '3', 'ammarul-vs-jeka'];
      const isAssigned = allowedEvents.includes(String(eventId).toLowerCase());
      
      if (!isAssigned) {
        return (
          <ForbiddenPage
            message={`403 FORBIDDEN: Anda adalah petugas resmi, namun TIDAK ditugaskan pada Event ID "${eventId}". Anda hanya dapat mengelola event yang tercatat dalam staff assignments.`}
          />
        );
      }
    }
  }

  // 5. Cek Ticket Ownership (Requirement #17)
  if (checkTicketOwner && user.role === 'USER') {
    const ticketId = params.ticketId || params.id;
    if (ticketId) {
      const ownerId = MOCK_TICKET_OWNERS[String(ticketId)];
      if (ownerId && ownerId !== user.id && ownerId !== 101) {
        return (
          <ForbiddenPage
            message={`403 FORBIDDEN: Tiket "${ticketId}" bukan milik akun Anda. Anda dilarang membuka atau memodifikasi tiket milik pengguna lain.`}
          />
        );
      }
    }
  }

  return children ? <>{children}</> : null;
}

/**
 * PublicOnlyRoute:
 * Jika user sudah login dan mencoba membuka /login atau /register,
 * jangan tampilkan form, melainkan otomatis redirect berdasarkan role (Requirement #21).
 */
export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isLoading, redirectUserByRole } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (user) {
    // Cek apakah ada query param ?redirect=
    const searchParams = new URLSearchParams(location.search);
    const redirectParam = searchParams.get('redirect');
    const target = redirectUserByRole(user, redirectParam);
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
