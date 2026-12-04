import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Ticket,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  Home as HomeIcon,
  Calendar,
  CreditCard,
  LogIn,
  UserPlus,
  ShieldCheck,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import './CustomerLayout.css';
import { useAuth } from '../../context/AuthContext';
import { concertApi } from '../../services/concertApi';

const LANDING_NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'event', label: 'Event' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'cara-pesan', label: 'Cara Pesan' },
  { id: 'faq', label: 'FAQ' },
  { id: 'kontak', label: 'Kontak Kami' },
];

export function CustomerLayout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTicketCount, setActiveTicketCount] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isLandingPage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'USER') {
      setActiveTicketCount(0);
      return;
    }
    concertApi
      .getMyTickets()
      .then((list) => setActiveTicketCount(list.filter((t) => t.status === 'VALID').length))
      .catch(() => setActiveTicketCount(0));
  }, [location.pathname, user]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setMobileMenuOpen(false);
    if (searchQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/events');
    }
  };

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="concertix-customer-layout">
      <header className={`concertix-navbar ${isScrolled ? 'scrolled' : ''}`}>
        <div className="navbar-container">
          <Link to={isLandingPage ? '/' : user ? '/home' : '/'} className="concertix-brand" style={{ display: 'flex', alignItems: 'center' }}>
            <img
              src="/concertix-logo.png"
              alt="CONCERTIX"
              className="navbar-brand-logo"
              style={{ height: 36, width: 'auto', objectFit: 'contain', display: 'block' }}
            />
          </Link>

          {!isLandingPage && user && (
            <form className="navbar-search desktop-only" onSubmit={handleSearchSubmit}>
              <Search className="search-icon" size={17} />
              <input
                type="text"
                placeholder="Cari konser atau artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button type="button" className="clear-btn" onClick={() => setSearchQuery('')}>
                  <X size={14} />
                </button>
              )}
              <button type="submit" className="search-submit-btn">
                Cari
              </button>
            </form>
          )}

          <nav className="navbar-links desktop-only">
            {isLandingPage ? (
              <>
                {LANDING_NAV_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                ))}
              </>
            ) : user ? (
              <>
                <Link to="/home" className={location.pathname === '/home' ? 'active' : ''}>
                  Home
                </Link>
                <Link to="/events" className={location.pathname.startsWith('/events') ? 'active' : ''}>
                  Events
                </Link>
                {user.role === 'USER' && (
                  <>
                    <Link to="/tickets" className={location.pathname.startsWith('/tickets') ? 'active' : ''}>
                      Tiket Saya ({activeTicketCount})
                    </Link>
                    <Link to="/orders" className={location.pathname.startsWith('/orders') ? 'active' : ''}>
                      Pesanan
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
                  Beranda
                </Link>
                <Link to="/login">Masuk</Link>
                <Link to="/register">Daftar</Link>
              </>
            )}
          </nav>

          <div className="navbar-actions">
            {user ? (
              <div className="user-menu-wrapper">
                <button
                  className="user-profile-toggle"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-expanded={userDropdownOpen}
                >
                  <div className="user-avatar-circle">{user.name.charAt(0).toUpperCase()}</div>
                  <div className="user-meta desktop-only">
                    <span className="user-name">{user.name.split(' ')[0]}</span>
                    <span className="user-role-badge">{user.role}</span>
                  </div>
                  <ChevronDown size={15} className={`chevron ${userDropdownOpen ? 'rotate' : ''}`} />
                </button>

                {userDropdownOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-user-header">
                      <p className="full-name">{user.name}</p>
                      <p className="email">{user.email}</p>
                    </div>

                    <div className="dropdown-divider" />

                    {(user.role === 'ADMIN' || user.role === 'SUPERADMIN') && (
                      <Link to="/admin" className="dropdown-item admin-highlight">
                        <LayoutDashboard size={16} /> Panel {user.role === 'SUPERADMIN' ? 'Superadmin' : 'Admin'}
                      </Link>
                    )}

                    <Link to="/home" className="dropdown-item">
                      <HomeIcon size={16} /> Halaman Home
                    </Link>

                    {user.role === 'USER' && (
                      <>
                        <Link to="/tickets" className="dropdown-item">
                          <Ticket size={16} /> Tiket Saya ({activeTicketCount})
                        </Link>
                        <Link to="/orders" className="dropdown-item">
                          <CreditCard size={16} /> Riwayat Pesanan
                        </Link>
                      </>
                    )}

                    <Link to="/profile" className="dropdown-item">
                      <User size={16} /> Profil Saya
                    </Link>

                    <div className="dropdown-divider" />

                    <button onClick={handleLogout} className="dropdown-item logout-action">
                      <LogOut size={16} /> Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons desktop-only" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Masuk
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Daftar
                </Link>
              </div>
            )}

            <button
              className="mobile-hamburger-btn mobile-only"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-drawer animate-fade-in">
            {!isLandingPage && user && (
              <form className="mobile-search-form" onSubmit={handleSearchSubmit}>
                <input
                  type="text"
                  placeholder="Cari konser atau artist..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Cari
                </button>
              </form>
            )}

            <nav className="mobile-nav-list">
              {isLandingPage ? (
                <>
                  {LANDING_NAV_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(item.id);
                      }}
                    >
                      {item.label}
                    </a>
                  ))}
                  {user ? (
                    <>
                      <Link to="/home" onClick={() => setMobileMenuOpen(false)}>Halaman Home</Link>
                      {(user.role === 'ADMIN' || user.role === 'SUPERADMIN') && (
                        <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Panel Admin</Link>
                      )}
                      <button onClick={handleLogout} className="mobile-logout-btn">
                        <LogOut size={16} /> Keluar Akun
                      </button>
                    </>
                  ) : (
                    <div className="mobile-auth-actions">
                      <Link to="/login" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Masuk</Link>
                      <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Daftar</Link>
                    </div>
                  )}
                </>
              ) : user ? (
                <>
                  <Link to="/home" onClick={() => setMobileMenuOpen(false)}>Home</Link>
                  <Link to="/events" onClick={() => setMobileMenuOpen(false)}>Events</Link>
                  {user.role === 'USER' && (
                    <>
                      <Link to="/tickets" onClick={() => setMobileMenuOpen(false)}>
                        Tiket Saya ({activeTicketCount})
                      </Link>
                      <Link to="/orders" onClick={() => setMobileMenuOpen(false)}>Pesanan</Link>
                    </>
                  )}
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>Profil</Link>
                  {(user.role === 'ADMIN' || user.role === 'SUPERADMIN') && (
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Panel Admin</Link>
                  )}
                  <button onClick={handleLogout} className="mobile-logout-btn">
                    <LogOut size={16} /> Keluar Akun
                  </button>
                </>
              ) : (
                <>
                  <Link to="/" onClick={() => setMobileMenuOpen(false)}>Beranda</Link>
                  <div className="mobile-auth-actions">
                    <Link to="/login" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Masuk</Link>
                    <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Daftar</Link>
                  </div>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="concertix-main-content">
        <Outlet />
      </main>

      <nav className="concertix-mobile-bottom-bar mobile-only" aria-label="Navigasi Mobile">
        {user ? (
          user.role === 'USER' ? (
            <>
              <Link to="/home" className={`bottom-bar-item ${location.pathname === '/home' ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap">
                  <HomeIcon size={19} />
                </div>
                <span className="bottom-bar-label">Home</span>
              </Link>
              <Link to="/events" className={`bottom-bar-item ${location.pathname.startsWith('/events') ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap">
                  <Calendar size={19} />
                </div>
                <span className="bottom-bar-label">Events</span>
              </Link>
              <Link to="/tickets" className={`bottom-bar-item ${location.pathname.startsWith('/tickets') ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap bottom-ticket-icon">
                  <Ticket size={19} />
                  {activeTicketCount > 0 && <span className="dot-badge">{activeTicketCount}</span>}
                </div>
                <span className="bottom-bar-label">Tiket Saya ({activeTicketCount})</span>
              </Link>
              <Link to="/orders" className={`bottom-bar-item ${location.pathname.startsWith('/orders') || location.pathname.startsWith('/payment') ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap">
                  <CreditCard size={19} />
                </div>
                <span className="bottom-bar-label">Pesanan</span>
              </Link>
            </>
          ) : (
            <>
              <Link to="/home" className={`bottom-bar-item ${location.pathname === '/home' ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap">
                  <HomeIcon size={19} />
                </div>
                <span className="bottom-bar-label">Home</span>
              </Link>
              <Link to="/events" className={`bottom-bar-item ${location.pathname.startsWith('/events') ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap">
                  <Calendar size={19} />
                </div>
                <span className="bottom-bar-label">Events</span>
              </Link>
              <Link to="/admin" className={`bottom-bar-item ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap">
                  <LayoutDashboard size={19} />
                </div>
                <span className="bottom-bar-label">Admin</span>
              </Link>
              <Link to="/profile" className={`bottom-bar-item ${location.pathname === '/profile' ? 'active' : ''}`}>
                <div className="bottom-bar-icon-wrap">
                  <User size={19} />
                </div>
                <span className="bottom-bar-label">Profil</span>
              </Link>
            </>
          )
        ) : (
          <>
            <a
              href="#beranda"
              onClick={(e) => {
                if (isLandingPage) {
                  e.preventDefault();
                  scrollToSection('beranda');
                }
              }}
              className={`bottom-bar-item ${isLandingPage ? 'active' : ''}`}
            >
              <div className="bottom-bar-icon-wrap">
                <HomeIcon size={19} />
              </div>
              <span className="bottom-bar-label">Beranda</span>
            </a>
            <a
              href="#event"
              onClick={(e) => {
                if (isLandingPage) {
                  e.preventDefault();
                  scrollToSection('event');
                }
              }}
              className="bottom-bar-item"
            >
              <div className="bottom-bar-icon-wrap">
                <Calendar size={19} />
              </div>
              <span className="bottom-bar-label">Event</span>
            </a>
            <Link to="/login" className={`bottom-bar-item ${location.pathname === '/login' ? 'active' : ''}`}>
              <div className="bottom-bar-icon-wrap">
                <LogIn size={19} />
              </div>
              <span className="bottom-bar-label">Masuk</span>
            </Link>
            <Link to="/register" className={`bottom-bar-item ${location.pathname === '/register' ? 'active' : ''}`}>
              <div className="bottom-bar-icon-wrap">
                <UserPlus size={19} />
              </div>
              <span className="bottom-bar-label">Daftar</span>
            </Link>
          </>
        )}
      </nav>

      <footer className="concertix-footer">
        <div className="footer-main-container" style={{ paddingTop: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, paddingBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src="/concertix-icon.png" alt="CONCERTIX" style={{ width: 32, height: 32, objectFit: 'contain' }} />
              <span className="brand-name">CONCERTIX</span>
            </div>
            <div className="verified-badge-pill">
              <ShieldCheck size={16} color="#10b981" />
              <span>Platform Pemesanan Tiket Konser Resmi</span>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <div className="copyright-text">
              &copy; {new Date().getFullYear()} CONCERTIX Indonesia. Seluruh Hak Cipta Dilindungi.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default CustomerLayout;
