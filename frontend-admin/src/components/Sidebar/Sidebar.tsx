import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  MapPin,
  Ticket, 
  ShoppingBag,
  Users, 
  UserCheck,
  QrCode,
  DoorOpen,
  Layers,
  Music,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  ChevronDown,
  PlusCircle,
  CheckCircle,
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
    <aside className="sidebar glass" style={{ width: 260, overflowY: 'auto' }}>
      <div className="sidebar-header" style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Link to="/admin" className="logo-container" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="logo-icon" style={{ background: '#FDB827', color: '#0f172a', fontWeight: 900, borderRadius: 8, width: 34, height: 34, display: 'grid', placeItems: 'center', fontSize: '1.1rem' }}>T</div>
          <div>
            <h2 className="text-gradient" style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>TixY Admin</h2>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1 }}>Control Panel</span>
          </div>
        </Link>
      </div>
      
      <nav className="sidebar-nav" style={{ padding: '1rem 0.75rem' }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 4 }}>
          {/* Dashboard */}
          <li>
            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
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
                <span>Events</span>
              </div>
              <ChevronDown size={14} style={{ transform: eventsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            
            {eventsOpen && (
              <ul style={{ listStyle: 'none', padding: '4px 0 4px 28px', margin: 0, display: 'grid', gap: 2 }}>
                <li>
                  <Link to="/admin/events" className={`nav-link ${location.pathname === '/admin/events' ? 'active' : ''}`} style={{ fontSize: '0.85rem' }}>
                    <span>All Events</span>
                  </Link>
                </li>
                <li>
                  <Link to="/admin/events/create" className={`nav-link ${location.pathname === '/admin/events/create' ? 'active' : ''}`} style={{ fontSize: '0.85rem' }}>
                    <PlusCircle size={14} />
                    <span>Create Event</span>
                  </Link>
                </li>
                <li>
                  <Link to="/admin/events/approval" className={`nav-link ${location.pathname === '/admin/events/approval' ? 'active' : ''}`} style={{ fontSize: '0.85rem' }}>
                    <CheckCircle size={14} />
                    <span>Event Approval</span>
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Venue */}
          <li>
            <Link to="/admin/venue" className={`nav-link ${location.pathname === '/admin/venue' ? 'active' : ''}`}>
              <MapPin size={18} />
              <span>Venue</span>
            </Link>
          </li>

          {/* Tickets */}
          <li>
            <Link to="/admin/tickets" className={`nav-link ${location.pathname === '/admin/tickets' ? 'active' : ''}`}>
              <Ticket size={18} />
              <span>Tickets</span>
            </Link>
          </li>

          {/* Orders */}
          <li>
            <Link to="/admin/orders" className={`nav-link ${location.pathname === '/admin/orders' ? 'active' : ''}`}>
              <ShoppingBag size={18} />
              <span>Orders</span>
            </Link>
          </li>

          {/* Users */}
          <li>
            <Link to="/admin/users" className={`nav-link ${location.pathname === '/admin/users' ? 'active' : ''}`}>
              <Users size={18} />
              <span>Users</span>
            </Link>
          </li>

          {/* Petugas (Requirement #14 & #38) */}
          <li>
            <Link to="/admin/staff" className={`nav-link ${location.pathname === '/admin/staff' ? 'active' : ''}`}>
              <UserCheck size={18} color="#FDB827" />
              <span style={{ fontWeight: 700, color: location.pathname === '/admin/staff' ? '#0f172a' : '#FDB827' }}>Petugas</span>
            </Link>
          </li>

          {/* Check-in */}
          <li>
            <Link to="/admin/checkins" className={`nav-link ${location.pathname === '/admin/checkins' ? 'active' : ''}`}>
              <QrCode size={18} />
              <span>Check-in</span>
            </Link>
          </li>

          {/* Gates */}
          <li>
            <Link to="/admin/gates" className={`nav-link ${location.pathname === '/admin/gates' ? 'active' : ''}`}>
              <DoorOpen size={18} />
              <span>Gates</span>
            </Link>
          </li>

          {/* Categories */}
          <li>
            <Link to="/admin/categories" className={`nav-link ${location.pathname === '/admin/categories' ? 'active' : ''}`}>
              <Layers size={18} />
              <span>Categories</span>
            </Link>
          </li>

          {/* Artists */}
          <li>
            <Link to="/admin/artists" className={`nav-link ${location.pathname === '/admin/artists' ? 'active' : ''}`}>
              <Music size={18} />
              <span>Artists</span>
            </Link>
          </li>

          {/* Reports */}
          <li>
            <Link to="/admin/reports" className={`nav-link ${location.pathname === '/admin/reports' ? 'active' : ''}`}>
              <BarChart3 size={18} />
              <span>Reports</span>
            </Link>
          </li>

          {/* Audit Logs */}
          <li>
            <Link to="/admin/audit-logs" className={`nav-link ${location.pathname === '/admin/audit-logs' ? 'active' : ''}`}>
              <FileText size={18} />
              <span>Audit Logs</span>
            </Link>
          </li>

          {/* Settings */}
          <li>
            <Link to="/admin/settings" className={`nav-link ${location.pathname === '/admin/settings' ? 'active' : ''}`}>
              <Settings size={18} />
              <span>Settings</span>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer" style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button
          onClick={handleLogout}
          className="nav-link logout-btn"
          style={{ width: '100%', cursor: 'pointer', border: 'none', background: 'none', textAlign: 'left', color: '#ef4444' }}
        >
          <LogOut size={18} />
          <span>Logout Admin</span>
        </button>
      </div>
    </aside>
  );
}
