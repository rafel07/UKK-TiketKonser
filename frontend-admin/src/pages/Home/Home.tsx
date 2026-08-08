import { ArrowRight, ArrowLeft, ArrowRight as ArrowRightIcon, Music, Trophy, Theater, Users, Tent, MapPin } from 'lucide-react';
import './Home.css';

export function Home() {
  return (
    <div className="home-page">
      <section className="hero-carousel">
        <div className="carousel-track">
          <div className="carousel-slide primary-slide">
            <div className="slide-content">
              <h1>AMMARUL VS JEKA</h1>
              <p>29 AGUSTUS 2026 | TENNIS INDOOR SENAYAN</p>
            </div>
          </div>
          <div className="carousel-slide secondary-slide">
            <div className="slide-content">
              {/* Other slide content */}
            </div>
          </div>
        </div>
        
        <button className="carousel-btn prev-btn"><ArrowLeft size={20} /></button>
        <button className="carousel-btn next-btn"><ArrowRight size={20} /></button>
        
        <div className="carousel-indicators">
          <span className="indicator active"></span>
          <span className="indicator"></span>
          <span className="indicator"></span>
          <span className="indicator"></span>
          <span className="indicator"></span>
        </div>
      </section>

      {/* Kategori Pilihan Section */}
      <section className="category-section">
        <div className="section-header">
          <h2>Kategori Pilihan</h2>
        </div>
        <div className="category-grid">
          {[
            { icon: Music, label: 'Konser Musik' },
            { icon: Trophy, label: 'Olahraga' },
            { icon: Theater, label: 'Teater & Drama' },
            { icon: Users, label: 'Seminar' },
            { icon: Tent, label: 'Festival' },
            { icon: MapPin, label: 'Atraksi' },
          ].map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div key={idx} className="category-card">
                <div className="category-icon">
                  <Icon size={32} />
                </div>
                <span>{cat.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Event Terbaru Section */}
      <section className="event-section">
        <div className="section-header">
          <div className="flex items-center gap-4">
            <h2>Event Terbaru</h2>
            <a href="/events" className="text-info text-sm hover-underline">Lihat semua</a>
          </div>
          <div className="flex gap-2">
            <button className="nav-circle-btn"><ArrowLeft size={16} /></button>
            <button className="nav-circle-btn"><ArrowRightIcon size={16} /></button>
          </div>
        </div>
        
        <div className="event-grid">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="event-card">
              <div className={`event-img-placeholder bg-${item}`}>
                {item === 1 && <h3>Konser Nasyid Nostalgia</h3>}
                {item === 2 && <h3>Ajang Pencarian Bakat 2026</h3>}
                {item === 3 && <h3>Byon8 Ammarul vs Jeka</h3>}
                {item === 4 && <h3>Lara Fest 3-OCT-26</h3>}
              </div>
              <div className="event-details">
                <h4>{['Konser Nasyid', 'Pencarian Bakat', 'Combat Showbiz', 'Lara Fest'][item-1]}</h4>
                <p className="event-date">Oct - Dec 2026</p>
                <p className="event-price">Mulai dari Rp 150.000</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Event Populer Section */}
      <section className="event-section bg-light-alt py-4 rounded-xl px-6">
        <div className="section-header">
          <div className="flex items-center gap-4">
            <h2>Event Paling Populer</h2>
            <a href="/events" className="text-info text-sm hover-underline">Lihat semua</a>
          </div>
        </div>
        
        <div className="event-grid">
          {[4, 1, 3, 2].map((item, index) => (
            <div key={index} className="event-card">
              <div className={`event-img-placeholder bg-${item}`}>
                <h3>Top Event {index + 1}</h3>
              </div>
              <div className="event-details">
                <h4>Trending Event {index + 1}</h4>
                <p className="event-date">Desember 2026</p>
                <p className="event-price">Mulai dari Rp 250.000</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Banner Promo / CTA */}
      <section className="cta-banner">
        <div className="cta-content">
          <h2>Dapatkan Diskon 20% untuk Pengguna Baru!</h2>
          <p>Daftar sekarang dan nikmati potongan harga khusus untuk pembelian tiket pertama Anda di semua konser pilihan.</p>
          <button className="btn btn-warning mt-4">Daftar Sekarang</button>
        </div>
      </section>

      {/* Info Tambahan */}
      <section className="features-section">
        <div className="feature-item">
          <div className="feature-icon bg-blue-100 text-blue-600">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h3>Pembayaran Aman</h3>
          <p>Kami menjamin keamanan semua transaksi dengan sistem enkripsi canggih.</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon bg-orange-100 text-orange-600">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h3>Customer Support 24/7</h3>
          <p>Tim dukungan kami siap membantu Anda kapan saja Anda butuhkan.</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon bg-green-100 text-green-600">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><path d="M22 6l-10 7L2 6"></path></svg>
          </div>
          <h3>E-Ticket Cepat</h3>
          <p>Tiket elektronik akan langsung dikirimkan ke email sesaat setelah bayar.</p>
        </div>
      </section>
    </div>
  );
}
