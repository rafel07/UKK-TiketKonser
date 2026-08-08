import { Outlet, Link } from 'react-router-dom';
import { Search, ShoppingCart } from 'lucide-react';
import './CustomerLayout.css';

export function CustomerLayout() {
  return (
    <div className="customer-layout">
      <header className="customer-header">
        <div className="customer-header-inner">
          <div className="flex items-center gap-4">
            <Link to="/" className="brand-logo">
              <span className="kios">Gerr</span><span className="tix">Tiket</span>
            </Link>
            <nav className="customer-nav">
              <Link to="/events">Event</Link>
              <Link to="/atraksi">Atraksi</Link>
              <Link to="/pricing">Pricing</Link>
            </nav>
          </div>
          
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input type="text" placeholder="Cari event dan atraksi di sini ..." />
          </div>

          <div className="flex items-center gap-4">
            <button className="cart-btn">
              <ShoppingCart size={24} />
            </button>
            <Link to="/login" className="btn btn-warning login-btn">Masuk</Link>
          </div>
        </div>
      </header>
      
      <main className="customer-main">
        <Outlet />
      </main>
      
      <footer className="customer-footer">
        <div className="footer-top">
          <div className="footer-grid">
            <div className="footer-col brand-col">
              <Link to="/" className="brand-logo mb-4" style={{ display: 'inline-block' }}>
                <span className="kios">Gerr</span><span className="tix">Tiket</span>
              </Link>
              <p>Platform pemesanan tiket event, konser, dan atraksi terpercaya di Indonesia. Dapatkan pengalaman tak terlupakan bersama kami.</p>
              <div className="social-links mt-4">
                <a href="#">
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.04c-5.5 0-10 4.48-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.54-4.5-10.02-10-10.02Z"/></svg>
                </a>
                <a href="#">
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M22.46 6c-.77.35-1.6.58-2.46.69a4.3 4.3 0 0 0 1.88-2.38 8.6 8.6 0 0 1-2.72 1.04 4.28 4.28 0 0 0-7.29 3.9A12.14 12.14 0 0 1 3 4.88a4.28 4.28 0 0 0 1.32 5.71 4.25 4.25 0 0 1-1.94-.53v.05a4.28 4.28 0 0 0 3.43 4.2 4.28 4.28 0 0 1-1.93.07 4.29 4.29 0 0 0 4 2.98 8.6 8.6 0 0 1-5.32 1.83c-.34 0-.68-.02-1.02-.06A12.1 12.1 0 0 0 12 21.5c8.38 0 12.96-6.95 12.96-12.96 0-.2 0-.4-.01-.6A9.28 9.28 0 0 0 24 4.56a9.07 9.07 0 0 1-2.54.7Z"/></svg>
                </a>
                <a href="#">
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.22.41.56.22.96.48 1.36.88.4.4.66.8.88 1.36.16.42.36 1.05.41 2.22.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.22-.22.56-.48.96-.88 1.36-.4.4-.8.66-1.36.88-.42.16-1.05.36-2.22.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.22-.41-.56-.22-.96-.48-1.36-.88-.4-.4-.66-.8-.88-1.36-.16-.42-.36-1.05-.41-2.22-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.22.22-.56.48-.96.88-1.36.4-.4.8-.66 1.36-.88.42-.16 1.05-.36 2.22-.41 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07c-1.27.06-2.14.26-2.9.56a5.88 5.88 0 0 0-2.12 1.38A5.88 5.88 0 0 0 .63 4.15C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.14.56 2.9a5.88 5.88 0 0 0 1.38 2.12 5.88 5.88 0 0 0 2.12 1.38c.76.3 1.63.5 2.9.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.14-.26 2.9-.56a5.88 5.88 0 0 0 2.12-1.38 5.88 5.88 0 0 0 1.38-2.12c.3-.76.5-1.63.56-2.9.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.14-.56-2.9a5.88 5.88 0 0 0-1.38-2.12A5.88 5.88 0 0 0 19.85.63c-.76-.3-1.63-.5-2.9-.56C15.67.01 15.26 0 12 0zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84zm0 10.16A4 4 0 1 1 16 12a4 4 0 0 1-4 4zm5.8-9.26a1.44 1.44 0 1 1 0-2.88 1.44 1.44 0 0 1 0 2.88z"/></svg>
                </a>
              </div>
            </div>
            
            <div className="footer-col">
              <h3>Jelajahi</h3>
              <ul>
                <li><Link to="/events">Semua Event</Link></li>
                <li><Link to="/atraksi">Atraksi & Hiburan</Link></li>
                <li><Link to="/promo">Promo & Diskon</Link></li>
                <li><Link to="/pricing">Harga Layanan</Link></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h3>Bantuan</h3>
              <ul>
                <li><Link to="/faq">Pusat Bantuan (FAQ)</Link></li>
                <li><Link to="/contact">Hubungi Kami</Link></li>
                <li><Link to="/terms">Syarat & Ketentuan</Link></li>
                <li><Link to="/privacy">Kebijakan Privasi</Link></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h3>Newsletter</h3>
              <p>Berlangganan untuk mendapatkan info event terbaru dan promo eksklusif.</p>
              <div className="newsletter-form mt-4">
                <input type="email" placeholder="Email Anda" className="form-control mb-2" />
                <button className="btn btn-warning w-100">Subscribe</button>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 GerrTiket. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
