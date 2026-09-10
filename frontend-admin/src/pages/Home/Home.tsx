import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, ArrowRight as ArrowRightIcon, Music, Trophy, Theater, Users, Tent, MapPin, Calendar, Clock, Star } from 'lucide-react';
import './Home.css';

const HERO_SLIDES = [
  {
    id: 1,
    title: 'AMMARUL VS JEKA',
    subtitle: 'COMBAT SHOWBIZ 2026',
    date: '29 AGUSTUS 2026 | TENNIS INDOOR SENAYAN',
    image: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=1200&auto=format&fit=crop',
    accent: '#FDB827'
  },
  {
    id: 2,
    title: 'COLDPLAY: MUSIC OF THE SPHERES',
    subtitle: 'WORLD TOUR EXCLUSIVE',
    date: '15 NOVEMBER 2026 | GELORA BUNG KARNO',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1200&auto=format&fit=crop',
    accent: '#ec4899'
  },
  {
    id: 3,
    title: 'DJAKARTA WAREHOUSE PROJECT',
    subtitle: 'THE BIGGEST EDM FESTIVAL',
    date: '11-13 DESEMBER 2026 | JIEXPO KEMAYORAN',
    image: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=1200&auto=format&fit=crop',
    accent: '#3b82f6'
  }
];

const FALLBACK_EVENTS = [
  { id: 1, title: 'Konser Nasyid Nostalgia', date: '10 Oct 2026', price: '150.000', location: 'Jakarta', image: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=800&auto=format&fit=crop' },
  { id: 2, title: 'Ajang Pencarian Bakat 2026', date: '25 Oct 2026', price: '200.000', location: 'Bandung', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop' },
  { id: 3, title: 'Byon8 Ammarul vs Jeka', date: '29 Aug 2026', price: '500.000', location: 'Jakarta', image: 'https://images.unsplash.com/photo-1559815039-44d32a9e530f?q=80&w=800&auto=format&fit=crop' },
  { id: 4, title: 'Lara Fest 3-OCT-26', date: '3 Oct 2026', price: '350.000', location: 'Surabaya', image: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=800&auto=format&fit=crop' },
  { id: 5, title: 'Teater Musikal Laskar Pelangi', date: '15 Nov 2026', price: '450.000', location: 'Jakarta', image: 'https://images.unsplash.com/photo-1507676184212-d0330a15233c?q=80&w=800&auto=format&fit=crop' },
  { id: 6, title: 'Standup Comedy Tour', date: '20 Dec 2026', price: '250.000', location: 'Bali', image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?q=80&w=800&auto=format&fit=crop' },
];

const formatMoney = (value: number | string | undefined) => {
  const numeric = Number(value ?? 0);
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(numeric);
};

export function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const eventListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchFeaturedEvents = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/events?size=6');
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setEvents(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch events:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedEvents();
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));

  const scrollEvents = (direction: 'left' | 'right') => {
    if (eventListRef.current) {
      const scrollAmount = 400;
      eventListRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const displayEvents = events.length ? events : FALLBACK_EVENTS;

  return (
    <div className="home-page">
      <section className="hero-carousel">
        <div 
          className="carousel-track" 
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {HERO_SLIDES.map((slide) => (
            <div key={slide.id} className="carousel-slide">
              <div 
                className="slide-bg" 
                style={{ backgroundImage: `url(${slide.image})` }}
              ></div>
              <div className="slide-overlay"></div>
              <div className="slide-content">
                <span className="slide-badge" style={{ backgroundColor: slide.accent }}>{slide.subtitle}</span>
                <h1>{slide.title}</h1>
                <p><Calendar size={18} /> {slide.date}</p>
                <div className="slide-actions">
                  <Link to={`/events/${slide.id}`} className="btn btn-primary btn-lg">Beli Tiket Sekarang</Link>
                  <button className="btn btn-secondary glass">Lihat Detail</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <button className="carousel-btn prev-btn glass" onClick={prevSlide}><ArrowLeft size={24} /></button>
        <button className="carousel-btn next-btn glass" onClick={nextSlide}><ArrowRight size={24} /></button>
        
        <div className="carousel-indicators">
          {HERO_SLIDES.map((_, idx) => (
            <button 
              key={idx}
              className={`indicator ${idx === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(idx)}
            ></button>
          ))}
        </div>
      </section>

      <section className="category-section">
        <div className="section-header">
          <h2>Jelajahi Kategori</h2>
        </div>
        <div className="category-grid">
          {[
            { id: 'musik', icon: Music, label: 'Konser Musik', color: '#ec4899', bg: 'linear-gradient(135deg, rgba(236,72,153,0.1) 0%, rgba(236,72,153,0.02) 100%)' },
            { id: 'olahraga', icon: Trophy, label: 'Olahraga', color: '#3b82f6', bg: 'linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(59,130,246,0.02) 100%)' },
            { id: 'teater', icon: Theater, label: 'Teater & Drama', color: '#8b5cf6', bg: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(139,92,246,0.02) 100%)' },
            { id: 'seminar', icon: Users, label: 'Seminar', color: '#10b981', bg: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(16,185,129,0.02) 100%)' },
            { id: 'festival', icon: Tent, label: 'Festival', color: '#f59e0b', bg: 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(245,158,11,0.02) 100%)' },
            { id: 'atraksi', icon: MapPin, label: 'Atraksi', color: '#ef4444', bg: 'linear-gradient(135deg, rgba(239,68,68,0.1) 0%, rgba(239,68,68,0.02) 100%)' },
          ].map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link to={`/events?category=${cat.id}`} key={idx} className="category-card" style={{ background: cat.bg, textDecoration: 'none' }}>
                <div className="category-icon" style={{ color: cat.color, boxShadow: `0 8px 20px -5px ${cat.color}50` }}>
                  <Icon size={32} />
                </div>
                <span>{cat.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="event-section">
        <div className="section-header">
          <div className="flex items-center gap-4">
            <h2>Event Terbaru <span className="title-accent"></span></h2>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/events" className="text-gradient font-bold hover-underline desktop-only">Lihat Semua Event</Link>
            <div className="nav-buttons">
              <button className="nav-circle-btn glass" onClick={() => scrollEvents('left')}><ArrowLeft size={18} /></button>
              <button className="nav-circle-btn glass" onClick={() => scrollEvents('right')}><ArrowRightIcon size={18} /></button>
            </div>
          </div>
        </div>
        
        <div className="event-scroll-container" ref={eventListRef}>
          {loading ? (
            <div className="glass-card" style={{ minWidth: 220, minHeight: 260 }}>Memuat event...</div>
          ) : (
            displayEvents.map((item) => {
              const firstTicket = item.ticketCategories?.[0];
              const eventId = item.id;
              const eventDate = new Date(item.event_date ?? item.date ?? Date.now());
              const day = eventDate.toLocaleDateString('id-ID', { day: 'numeric' });
              const month = eventDate.toLocaleDateString('id-ID', { month: 'short' });
              return (
                <Link to={`/events/${eventId}`} key={eventId} className="event-card-premium">
                  <div className="event-img-wrapper" style={{ backgroundImage: `url(${item.image || 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=800&auto=format&fit=crop'})` }}>
                    <div className="event-img-overlay"></div>
                    <div className="event-date-badge">
                      <span className="day">{day}</span>
                      <span className="month">{month}</span>
                    </div>
                    <button className="favorite-btn" onClick={(e) => { e.preventDefault(); }}><Star size={18} /></button>
                  </div>
                  <div className="event-details">
                    <div className="event-meta">
                      <span className="meta-item"><MapPin size={14}/> {item.location || 'Jakarta'}</span>
                      <span className="meta-item"><Clock size={14}/> 19:00 WIB</span>
                    </div>
                    <h4>{item.title}</h4>
                    <div className="event-footer">
                      <div className="price-box">
                        <span className="price-label">Mulai dari</span>
                        <p className="event-price">{formatMoney(firstTicket?.price ?? item.price ?? 0)}</p>
                      </div>
                      <div className="buy-icon-btn">
                        <ArrowRightIcon size={20} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </section>

      <section className="cta-banner premium-gradient">
        <div className="cta-content">
          <div className="cta-badge">PENAWARAN TERBATAS</div>
          <h2>Dapatkan Diskon 20% untuk Pengguna Baru!</h2>
          <p>Daftar sekarang dan nikmati potongan harga khusus untuk pembelian tiket pertama Anda di semua konser pilihan. Kuota terbatas!</p>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-warning btn-lg">Klaim Promo Sekarang</Link>
          </div>
        </div>
        <div className="cta-decoration dec-1"></div>
        <div className="cta-decoration dec-2"></div>
      </section>

      <section className="features-section">
        <div className="feature-item glass">
          <div className="feature-icon bg-blue">
            <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4 -4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h3>Pembayaran 100% Aman</h3>
          <p>Kami menjamin keamanan semua transaksi dengan sistem enkripsi tingkat bank yang canggih.</p>
        </div>
        <div className="feature-item glass">
          <div className="feature-icon bg-orange">
            <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h3>Layanan Pelanggan 24/7</h3>
          <p>Tim dukungan kami siap membantu Anda kapan saja Anda butuhkan melalui live chat dan email.</p>
        </div>
        <div className="feature-item glass">
          <div className="feature-icon bg-green">
            <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><path d="M22 6l-10 7L2 6"></path></svg>
          </div>
          <h3>E-Ticket Instan</h3>
          <p>Tiket elektronik akan langsung dikirimkan ke email sesaat setelah konfirmasi pembayaran.</p>
        </div>
      </section>
    </div>
  );
}
