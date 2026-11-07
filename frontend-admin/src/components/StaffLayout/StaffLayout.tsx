import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { QrCode, History, Calendar, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './StaffLayout.css';

export function StaffLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/staff', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/staff/events', label: 'My Assigned Events', icon: Calendar },
    { path: '/staff/checkin', label: 'Scan Ticket', icon: QrCode },
    { path: '/staff/checkin/history', label: 'Check-in History', icon: History },
    { path: '/staff/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="staff-layout">
      <header className="staff-header glass">
        <div className="staff-header-inner">
          <div className="staff-brand">
            <Link to="/staff" className="brand-logo" style={{ textDecoration: 'none' }}>
              <div className="logo-icon-wrapper staff-badge-icon" style={{ background: 'var(--yellow-400)', width: 36, height: 36, borderRadius: 10, display: 'grid', placeItems: 'center' }}>
                <QrCode size={20} color="#0f172a" />
              </div>
              <div>
                <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.02em', marginLeft: 8 }}>
                  ARTATIX <span style={{ fontSize: '0.75rem', color: 'var(--yellow-400)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 800 }}>Gate Staff</span>
                </span>
              </div>
            </Link>
          </div>

          <nav className="staff-nav desktop-only">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`staff-nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="staff-header-right">
            <div className="staff-user-chip desktop-only">
              <div className="staff-avatar">{user?.name ? user.name.charAt(0) : 'P'}</div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>{user?.name || 'Petugas'}</div>
                <div style={{ fontSize: '0.75rem', color: '#FDB827', textTransform: 'uppercase' }}>PETUGAS OPERASIONAL</div>
              </div>
            </div>

            <button onClick={handleLogout} className="btn staff-logout-btn" title="Logout">
              <LogOut size={16} />
              <span className="desktop-only">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="staff-main-content">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation for Staff */}
      <div className="staff-mobile-bottom-nav mobile-only glass">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`staff-bottom-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
