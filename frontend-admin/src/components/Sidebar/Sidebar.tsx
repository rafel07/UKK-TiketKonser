import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Ticket, 
  ShoppingBag,
  Users, 
  UserCheck,
  QrCode,
  LogOut,
  ChevronDown,
  PlusCircle,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [eventsOpen, setEventsOpen] = useState(
    location.pathname.startsWith('/admin/events')
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar concertix-admin-sidebar">
      <div className="sidebar-header">
        <Link to="/admin" className="logo-container" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
          <img
            src="/concertix-icon.png"
            alt="CONCERTIX"
            style={{ width: 38, height: 38, objectFit: 'contain', flexShrink: 0 }}
          />
          <div>
            <h2 className="admin-logo-title">CONCERTIX</h2>
            <span className="admin-control-tag">Admin Console</span>
          </div>
        </Link>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          {/* Dashboard */}
          <li>
            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>
              <LayoutDashboard size={18} />
              <span>Dashboard Analytics</span>
            </Link>
          </li>

          {/* Events Dropdown */}
          <li>
            <button
              onClick={() => setEventsOpen(!eventsOpen)}
              className={`nav-link w-100 ${location.pathname.startsWith('/admin/events') ? 'active' : ''}`}
              style={{ justifyContent: 'space-between', background: 'none', border: 'none', width: '100%', cursor: 'pointer', textAlign: 'left' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Calendar size={18} />
                <span>Event Management</span>
              </div>
              <ChevronDown size={14} style={{ transform: eventsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            
            {eventsOpen && (
              <ul className="subnav-list">
                <li>
                  <Link to="/admin/events" className={`nav-link ${location.pathname === '/admin/events' ? 'active' : ''}`}>
                    <span>All Events</span>
                  </Link>
                </li>
                <li>
                  <Link to="/admin/events/create" className={`nav-link ${location.pathname === '/admin/events/create' ? 'active' : ''}`}>
                    <PlusCircle size={14} />
                    <span>Create Event</span>
                  </Link>
                </li>
                <li>
                  <Link to="/admin/events/approval" className={`nav-link ${location.pathname === '/admin/events/approval' ? 'active' : ''}`}>
                    <CheckCircle size={14} />
                    <span>Event Approval</span>
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Ticket Inventory */}
          <li>
            <Link to="/admin/tickets" className={`nav-link ${location.pathname === '/admin/tickets' ? 'active' : ''}`}>
              <Ticket size={18} />
              <span>Ticket Categories</span>
            </Link>
          </li>

          {/* Orders / Transactions */}
          <li>
            <Link to="/admin/orders" className={`nav-link ${location.pathname === '/admin/orders' ? 'active' : ''}`}>
              <ShoppingBag size={18} />
              <span>Transactions & Orders</span>
            </Link>
          </li>

          {/* User Management */}
          <li>
            <Link to="/admin/users" className={`nav-link ${location.pathname === '/admin/users' ? 'active' : ''}`}>
              <Users size={18} />
              <span>Buyer Management</span>
            </Link>
          </li>

          {/* Staff & Gate Access */}
          <li>
            <Link to="/admin/staff" className={`nav-link ${location.pathname === '/admin/staff' ? 'active' : ''}`}>
              <UserCheck size={18} />
              <span>Staff & Petugas</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/checkins" className={`nav-link ${location.pathname === '/admin/checkins' ? 'active' : ''}`}>
              <QrCode size={18} />
              <span>Check-in Logs</span>
            </Link>
          </li>

          {/* Direct link to public site */}
          <li style={{ marginTop: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
            <Link to="/" className="nav-link public-site-link">
              <ExternalLink size={16} />
              <span>Lihat Website Public</span>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={16} />
          <span>Keluar Admin</span>
        </button>
      </div>
    </aside>
  );
}
export default Sidebar;
