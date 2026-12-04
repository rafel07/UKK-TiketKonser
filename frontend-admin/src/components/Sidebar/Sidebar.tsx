import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Ticket,
  Mic2,
  Tags,
  Users,
  ScrollText,
  LogOut,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar concertix-admin-sidebar">
      <div className="sidebar-header">
        <Link
          to="/admin"
          className="logo-container"
          style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}
        >
          <img
            src="/concertix-icon.png"
            alt="CONCERTIX"
            style={{ width: 38, height: 38, objectFit: 'contain', flexShrink: 0 }}
          />
          <div>
            <h2 className="admin-logo-title">CONCERTIX</h2>
            <span className="admin-control-tag">
              {isSuperadmin ? 'Superadmin Console' : 'Admin Console'}
            </span>
          </div>
        </Link>
      </div>

      <nav className="sidebar-nav">
        <ul>
          <li>
            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
          </li>

          <li>
            <Link
              to="/admin/artists"
              className={`nav-link ${location.pathname.startsWith('/admin/artists') ? 'active' : ''}`}
            >
              <Mic2 size={18} />
              <span>Artist Management</span>
            </Link>
          </li>

          <li>
            <Link
              to="/admin/events"
              className={`nav-link ${location.pathname.startsWith('/admin/events') ? 'active' : ''}`}
            >
              <Calendar size={18} />
              <span>Event Management</span>
            </Link>
          </li>

          <li>
            <Link
              to="/admin/categories"
              className={`nav-link ${location.pathname.startsWith('/admin/categories') ? 'active' : ''}`}
            >
              <Tags size={18} />
              <span>Kategori Tiket</span>
            </Link>
          </li>

          <li>
            <Link
              to="/admin/tickets"
              className={`nav-link ${location.pathname.startsWith('/admin/tickets') ? 'active' : ''}`}
            >
              <Ticket size={18} />
              <span>Tiket & Pesanan</span>
            </Link>
          </li>

          {isSuperadmin && (
            <>
              <li
                style={{
                  marginTop: '0.75rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--border-light)',
                }}
              >
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: 'var(--text-muted)',
                    padding: '0 1rem 0.35rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  <ShieldCheck size={13} color="#7c3aed" /> Khusus Superadmin
                </div>
              </li>
              <li>
                <Link
                  to="/admin/users"
                  className={`nav-link ${location.pathname.startsWith('/admin/users') ? 'active' : ''}`}
                >
                  <Users size={18} />
                  <span>User Management</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/logs"
                  className={`nav-link ${location.pathname.startsWith('/admin/logs') ? 'active' : ''}`}
                >
                  <ScrollText size={18} />
                  <span>System Logs</span>
                </Link>
              </li>
            </>
          )}

          <li
            style={{
              marginTop: '1rem',
              borderTop: '1px solid var(--border-light)',
              paddingTop: '0.75rem',
            }}
          >
            <Link to="/home" className="nav-link public-site-link">
              <ExternalLink size={16} />
              <span>Lihat Halaman Home</span>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={16} />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
