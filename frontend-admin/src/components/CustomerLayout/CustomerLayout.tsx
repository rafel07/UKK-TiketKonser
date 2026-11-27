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
  Compass,
  Calendar,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Phone,
  CreditCard,
  QrCode
} from 'lucide-react';
import { useState, useEffect } from 'react';
import './CustomerLayout.css';
import { useAuth } from '../../context/AuthContext';
import { TicketStore } from '../../services/ticketStore';

export function CustomerLayout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTicketCount, setActiveTicketCount] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Update ticket count badge
  useEffect(() => {
    if (!user) {
      setActiveTicketCount(0);
      return;
    }
    const tickets = TicketStore.getETickets();
    const validCount = tickets.filter(t => t.status === 'VALID').length;
    setActiveTicketCount(validCount);
  }, [location.pathname, user]);

  // Close mobile menu on route change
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
    if (searchQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/events');
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setTimeout(() => setNewsletterSubscribed(false), 4000);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="concertix-customer-layout">
      {/* Top Banner Alert (Concertix Highlights) */}
      <div className="concertix-top-announcement">
        <div className="announcement-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span className="announcement-badge">
            <Sparkles size={13} /> PRESALE AKTIF
          </span>
          <span className="announcement-text">
            Tiket <strong>Coldplay</strong> & <strong>DWP Fest 2026</strong> tersedia! Gunakan voucher <span className="voucher-highlight">CONCERTIXFIRST</span>.
          </span>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header className={`concertix-navbar ${isScrolled ? 'scrolled' : ''}`}>
        <div className="navbar-container">
          {/* Logo Brand */}
          <Link to="/landingpage" className="concertix-brand" style={{ display: 'flex', alignItems: 'center' }}>
            <img
              src="/concertix-logo.png"
              alt="CONCERTIX"
              style={{ height: 38, width: 'auto', objectFit: 'contain', display: 'block' }}
            />
          </Link>

          {/* Desktop Search Bar */}
          <form className="navbar-search desktop-only" onSubmit={handleSearchSubmit}>
            <Search className="search-icon" size={17} />
            <input
              type="text"
              placeholder="Cari konser, festival, artis favorit..."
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

          {/* Navigation Links */}
          <nav className="navbar-links desktop-only">
            <Link to="/landingpage" className={location.pathname === '/landingpage' ? 'active' : ''}>
              Home
            </Link>
            <Link to="/events" className={location.pathname === '/events' ? 'active' : ''}>
              Explore Events
            </Link>
            <Link to="/categories" className={location.pathname === '/categories' ? 'active' : ''}>
              Categories
            </Link>
            <a href="/landingpage#how-it-works">How It Works</a>
            <a href="/landingpage#why-us">About Us</a>
          </nav>

          {/* Right Action Buttons */}
          <div className="navbar-actions">
            {/* Auth Dropdown / Buttons */}
            {user ? (
              <div className="user-menu-wrapper">
                <button
                  className="user-profile-toggle"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-expanded={userDropdownOpen}
                >
                  <div className="user-avatar-circle">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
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

                    <div className="dropdown-divider"></div>

                    {user.role === 'ADMIN' && (
                      <Link to="/admin" className="dropdown-item admin-highlight">
                        <LayoutDashboard size={16} /> Admin Portal
                      </Link>
                    )}

                    {(user.role === 'PETUGAS' || user.role === 'ADMIN') && (
                      <Link to="/staff" className="dropdown-item staff-highlight">
                        <QrCode size={16} /> Petugas Check-In
                      </Link>
                    )}

                    <Link to="/dashboard" className="dropdown-item">
                      <LayoutDashboard size={16} /> User Dashboard
                    </Link>

                    <Link to="/tickets" className="dropdown-item">
                      <Ticket size={16} /> My Tickets ({activeTicketCount})
                    </Link>

                    <Link to="/orders" className="dropdown-item">
                      <CreditCard size={16} /> Riwayat Transaksi
                    </Link>

                    <Link to="/profile" className="dropdown-item">
                      <User size={16} /> Profil Saya
                    </Link>

                    <div className="dropdown-divider"></div>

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

            {/* Mobile Hamburger Toggle */}
            <button
              className="mobile-hamburger-btn mobile-only"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="mobile-drawer animate-fade-in">
            <form className="mobile-search-form" onSubmit={handleSearchSubmit}>
              <Search size={16} />
              <input
                type="text"
                placeholder="Cari konser, artis favorit..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Cari
              </button>
            </form>

            <nav className="mobile-nav-list">
              <Link to="/landingpage" onClick={() => setMobileMenuOpen(false)}>
                Home
              </Link>
              {user ? (
                <>
                  <Link to="/events" onClick={() => setMobileMenuOpen(false)}>
                    Explore Events
                  </Link>
                  <Link to="/categories" onClick={() => setMobileMenuOpen(false)}>
                    Categories
                  </Link>
                  <Link to="/tickets" onClick={() => setMobileMenuOpen(false)}>
                    My Tickets ({activeTicketCount})
                  </Link>
                  <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                    Dashboard
                  </Link>
                  <Link to="/orders" onClick={() => setMobileMenuOpen(false)}>
                    Riwayat Transaksi
                  </Link>
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>
                    Profil
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
                      Admin Portal
                    </Link>
                  )}
                  <button onClick={handleLogout} className="mobile-logout-btn">
                    <LogOut size={16} /> Keluar Akun
                  </button>
                </>
              ) : (
                <>
                  <a href="/landingpage#how-it-works" onClick={() => setMobileMenuOpen(false)}>
                    How It Works
                  </a>
                  <a href="/landingpage#why-us" onClick={() => setMobileMenuOpen(false)}>
                    About Us
                  </a>
                  <div className="mobile-auth-actions" style={{ display: 'flex', gap: 8 }}>
                    <Link to="/login" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>
                      Masuk
                    </Link>
                    <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>
                      Daftar
                    </Link>
                  </div>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Page Body */}
      <main className="concertix-main-content">
        <Outlet />
      </main>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <div className="concertix-mobile-bottom-bar mobile-only">
        <Link to="/landingpage" className={`bottom-bar-item ${location.pathname === '/landingpage' ? 'active' : ''}`}>
          <Compass size={20} />
          <span>Home</span>
        </Link>
        {user ? (
          <>
            <Link to="/events" className={`bottom-bar-item ${location.pathname === '/events' ? 'active' : ''}`}>
              <Calendar size={20} />
              <span>Events</span>
            </Link>
            <Link to="/tickets" className={`bottom-bar-item ${location.pathname === '/tickets' ? 'active' : ''}`}>
              <div className="bottom-ticket-icon">
                <Ticket size={20} />
                {activeTicketCount > 0 && <span className="dot-badge">{activeTicketCount}</span>}
              </div>
              <span>Tickets</span>
            </Link>
            <Link to="/dashboard" className={`bottom-bar-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
              <User size={20} />
              <span>Akun</span>
            </Link>
          </>
        ) : (
          <>
            <Link to="/login" className={`bottom-bar-item ${location.pathname === '/login' ? 'active' : ''}`}>
              <User size={20} />
              <span>Masuk</span>
            </Link>
            <Link to="/register" className={`bottom-bar-item ${location.pathname === '/register' ? 'active' : ''}`}>
              <Sparkles size={20} />
              <span>Daftar</span>
            </Link>
          </>
        )}
      </div>

      {/* Professional Concertix Footer */}
      <footer className="concertix-footer">
        {/* Newsletter Subscription Strip */}
        <div className="footer-newsletter-banner">
          <div className="newsletter-inner">
            <div className="newsletter-text">
              <span className="newsletter-badge">NEWSLETTER PRESALE</span>
              <h3>Jangan Ketinggalan Tiket Konser Idamanmu</h3>
              <p>Dapatkan jadwal konser terbaru, akses early presale, dan promo tiket eksklusif langsung di email Anda.</p>
            </div>
            <form className="newsletter-form-box" onSubmit={handleNewsletterSubmit}>
              <div className="newsletter-input-group">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  required
                  placeholder="Masukkan alamat email Anda..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit" className="btn btn-accent">
                  Langganan
                </button>
              </div>
              {newsletterSubscribed && (
                <div className="newsletter-success-toast">
                  <CheckCircle2 size={16} /> Terima kasih! Anda telah terdaftar dalam info presale Concertix.
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="footer-main-container">
          <div className="footer-columns-grid">
            {/* Col 1: Brand & Mission */}
            <div className="footer-col brand-col">
              <Link to="/landingpage" className="footer-brand" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <img
                  src="/concertix-icon.png"
                  alt="CONCERTIX"
                  style={{ width: 32, height: 32, objectFit: 'contain' }}
                />
                <span className="brand-name">CONCERTIX</span>
              </Link>
              <p className="brand-tagline">
                Platform ticketing konser musik dan festival resmi #1 di Indonesia. Menyajikan pengalaman pembelian tiket yang aman, terpercaya, dan bebas calo.
              </p>
              <div className="verified-badge-pill">
                <ShieldCheck size={16} color="#10b981" />
                <span>100% Authorized Ticket Partner</span>
              </div>
              <div className="social-media-links">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
                </a>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="Youtube">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><polygon points="10 15 15 12 10 9 10 15"/></svg>
                </a>
              </div>
            </div>

            {/* Col 2: Kategori Konser */}
            <div className="footer-col">
              <h4 className="footer-heading">Kategori Konser</h4>
              <ul className="footer-menu">
                <li><Link to="/events?category=Music+Festival">Music Festival</Link></li>
                <li><Link to="/events?category=Concert">International Concert</Link></li>
                <li><Link to="/events?category=K-Pop">K-Pop World Tour</Link></li>
                <li><Link to="/events?category=Pop+Music">Pop Music Showcase</Link></li>
                <li><Link to="/events?category=Rock">Rock & Metal Open Air</Link></li>
                <li><Link to="/events?category=Jazz">Jazz & Soul Festival</Link></li>
                <li><Link to="/events?category=EDM">EDM & Rave Party</Link></li>
              </ul>
            </div>

            {/* Col 3: Layanan Pelanggan */}
            <div className="footer-col">
              <h4 className="footer-heading">Layanan Pelanggan</h4>
              <ul className="footer-menu">
                <li><Link to="/tickets">Cek Status E-Ticket</Link></li>
                <li><a href="/landingpage#how-it-works">Cara Pembelian Tiket</a></li>
                <li><a href="/landingpage#why-us">Garansi Tiket Asli</a></li>
                <li><a href="/landingpage#faq">Pusat Bantuan & FAQ</a></li>
                <li><Link to="/orders">Riwayat Transaksi</Link></li>
                <li><a href="/landingpage#refund">Kebijakan Pembatalan</a></li>
              </ul>
            </div>

            {/* Col 4: Pembayaran & Legal */}
            <div className="footer-col payment-col">
              <h4 className="footer-heading">Metode Pembayaran Resmi</h4>
              <p className="payment-intro">Didukung oleh payment gateway berlisensi Bank Indonesia (Midtrans Snap):</p>
              <div className="payment-icons-grid">
                <span className="pay-chip">BCA VA</span>
                <span className="pay-chip">Mandiri VA</span>
                <span className="pay-chip">BNI VA</span>
                <span className="pay-chip">BRI VA</span>
                <span className="pay-chip">Permata</span>
                <span className="pay-chip highlight-qris">QRIS</span>
                <span className="pay-chip">GoPay</span>
                <span className="pay-chip">ShopeePay</span>
                <span className="pay-chip">Visa / Master</span>
              </div>
              <div className="support-contact">
                <div className="support-item">
                  <Mail size={15} /> support@concertix.co.id
                </div>
                <div className="support-item">
                  <Phone size={15} /> +62 21 8062 9000 (WhatsApp 24/7)
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <div className="copyright-text">
              &copy; {new Date().getFullYear()} CONCERTIX Indonesia (PT Concertix Solusi Digital). Seluruh Hak Cipta Dilindungi.
            </div>
            <div className="footer-legal-links">
              <a href="#">Syarat & Ketentuan</a>
              <span className="sep">&bull;</span>
              <a href="#">Kebijakan Privasi</a>
              <span className="sep">&bull;</span>
              <a href="#">Panduan Promotor</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
export default CustomerLayout;
