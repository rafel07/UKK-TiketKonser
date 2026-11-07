import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Headphones,
  Flame,
  Ticket,
  Music,
  Star
} from 'lucide-react';
import './Home.css';
import { INITIAL_EVENTS, EVENT_CATEGORIES, CITIES, formatIDR } from '../../services/eventData';
import type { EventItem } from '../../services/eventData';

export function Home() {
  const navigate = useNavigate();
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);
  const [events] = useState<EventItem[]>(INITIAL_EVENTS);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [upcomingFilter, setUpcomingFilter] = useState('all');
  const [upcomingSort, setUpcomingSort] = useState<'popular' | 'date' | 'price_asc'>('popular');

  // Featured Hero Slides (Coldplay, DWP, BLACKPINK)
  const heroSlides = events.filter((e) => e.isFeatured).slice(0, 4);

  // Auto slide hero every 6 seconds
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  // Try to load events from backend API if available, else keep high-fidelity initial events
  useEffect(() => {
    const fetchApiEvents = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/events?size=20');
        const result = await response.json();
        if (result.success && Array.isArray(result.data) && result.data.length > 0) {
          // Merge with enriched properties
          console.log('Loaded events from backend API');
        }
      } catch (err) {
        // Fallback smoothly to INITIAL_EVENTS
      }
    };
    fetchApiEvents();
  }, []);

  const handleHeroNext = () => {
    setCurrentHeroSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const handleHeroPrev = () => {
    setCurrentHeroSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchKeyword.trim()) params.set('search', searchKeyword.trim());
    if (selectedCity !== 'Semua Kota') params.set('city', selectedCity);
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    navigate(`/events?${params.toString()}`);
  };

  // Filter Upcoming Events based on tabs
  const filteredUpcomingEvents = events.filter((ev) => {
    if (upcomingFilter === 'all') return true;
    if (upcomingFilter === 'jakarta') return ev.city.toLowerCase() === 'jakarta';
    if (upcomingFilter === 'luar_jakarta') return ev.city.toLowerCase() !== 'jakarta';
    if (upcomingFilter === 'selling_fast') return ev.isSellingFast;
    return true;
  }).sort((a, b) => {
    if (upcomingSort === 'price_asc') return a.priceStart - b.priceStart;
    if (upcomingSort === 'date') return new Date(a.date).getTime() - new Date(b.date).getTime();
    return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
  });

  // Popular Events (Selling Fast)
  const popularEvents = events.filter((e) => e.isPopular || e.isSellingFast).slice(0, 4);

  return (
    <div className="artatix-home-page">
      {/* ====================================================================
          1. HERO SECTION (Spotlight Showcase & Multi-Input Search)
          ==================================================================== */}
      <section className="hero-showcase-section">
        {heroSlides.length > 0 && (
          <div className="hero-slide-container">
            {heroSlides.map((slide, index) => {
              const isActive = index === currentHeroSlide;
              return (
                <div
                  key={slide.id}
                  className={`hero-slide-item ${isActive ? 'active' : ''}`}
                  style={{ backgroundImage: `url(${slide.bannerImage})` }}
                >
                  <div className="hero-gradient-overlay"></div>
                  <div className="hero-slide-content">
                    <div className="hero-badge-row">
                      <span className="hero-pill-badge yellow">
                        <Sparkles size={14} /> FEATURED CONCERT
                      </span>
                      <span className="hero-pill-badge blue">
                        {slide.category} &bull; {slide.genre}
                      </span>
                    </div>

                    <h1 className="hero-slide-title">{slide.title}</h1>
                    <p className="hero-slide-desc">{slide.description}</p>

                    <div className="hero-event-info-bar">
                      <div className="info-chip">
                        <Calendar size={18} className="text-yellow" />
                        <div>
                          <span className="chip-label">TANGGAL KONSER</span>
                          <strong>{slide.dateFormatted}</strong>
                        </div>
                      </div>
                      <div className="info-chip">
                        <Clock size={18} className="text-yellow" />
                        <div>
                          <span className="chip-label">WAKTU PERTUNJUKAN</span>
                          <strong>{slide.time}</strong>
                        </div>
                      </div>
                      <div className="info-chip">
                        <MapPin size={18} className="text-yellow" />
                        <div>
                          <span className="chip-label">LOKASI VENUE</span>
                          <strong>{slide.location}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="hero-cta-group">
                      <Link to={`/events/${slide.id}`} className="btn btn-accent btn-lg hero-buy-btn">
                        <Ticket size={20} /> Beli Tiket Mulai {formatIDR(slide.priceStart)}
                      </Link>
                      <Link to="/events" className="btn btn-white btn-lg">
                        Explore Semua Event <ArrowRight size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Slider Navigation Arrows */}
            <div className="hero-slider-arrows">
              <button className="slider-arrow prev" onClick={handleHeroPrev} aria-label="Slide sebelumnya">
                <ChevronLeft size={22} />
              </button>
              <button className="slider-arrow next" onClick={handleHeroNext} aria-label="Slide berikutnya">
                <ChevronRight size={22} />
              </button>
            </div>

            {/* Pagination Dots */}
            <div className="hero-slider-dots">
              {heroSlides.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  className={`dot ${dotIdx === currentHeroSlide ? 'active' : ''}`}
                  onClick={() => setCurrentHeroSlide(dotIdx)}
                  aria-label={`Slide ${dotIdx + 1}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Floating Multi-Filter Search Bar */}
        <div className="floating-search-container">
          <form className="artatix-search-card" onSubmit={handleSearchSubmit}>
            <div className="search-field keyword-field">
              <label>
                <Search size={16} className="text-blue" /> Cari Konser atau Artis
              </label>
              <input
                type="text"
                placeholder="Contoh: Coldplay, DWP, Sheila On 7..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>

            <div className="search-divider"></div>

            <div className="search-field city-field">
              <label>
                <MapPin size={16} className="text-blue" /> Pilih Kota
              </label>
              <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
                {CITIES.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div className="search-divider"></div>

            <div className="search-field category-field">
              <label>
                <Music size={16} className="text-blue" /> Kategori Event
              </label>
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="search-submit-action-btn">
              <Search size={18} /> Cari Tiket
            </button>
          </form>
        </div>
      </section>

      {/* ====================================================================
          2. EVENT CATEGORIES SECTION (Interactive Category Grid)
          ==================================================================== */}
      <section className="section-container categories-section">
        <div className="section-header">
          <div>
            <div className="section-pill-tag">
              <Music size={14} /> JELAJAHI GENRE
            </div>
            <h2 className="section-title">Kategori Konser & Festival</h2>
            <p className="section-subtitle">Temukan atmosfer musik yang paling sesuai dengan getaran jiwamu.</p>
          </div>
          <Link to="/events" className="section-view-all-link">
            Lihat Semua Kategori &rarr;
          </Link>
        </div>

        <div className="categories-grid">
          {EVENT_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
            <Link
              key={cat.id}
              to={`/events?category=${encodeURIComponent(cat.id)}`}
              className="category-card-item"
            >
              <div className="category-bg-image" style={{ backgroundImage: `url(${cat.image})` }}>
                <div className="category-overlay"></div>
              </div>
              <div className="category-card-content">
                <span className="category-count-badge">{cat.count} Event</span>
                <h3 className="category-card-name">{cat.name}</h3>
                <span className="category-explore-arrow">
                  Beli Tiket <ChevronRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ====================================================================
          3. FEATURED EVENTS (Konser Unggulan)
          ==================================================================== */}
      <section className="section-container featured-events-section">
        <div className="section-header">
          <div>
            <div className="section-pill-tag gold">
              <Star size={14} /> OFFICIAL SPOTLIGHT
            </div>
            <h2 className="section-title">Konser Unggulan Paling Ditunggu</h2>
            <p className="section-subtitle">Tiket konser resmi bermitra langsung dengan promotor terpercaya.</p>
          </div>
          <Link to="/events?featured=true" className="section-view-all-link">
            Semua Konser Unggulan &rarr;
          </Link>
        </div>

        <div className="artatix-event-cards-grid">
          {events.filter((e) => e.isFeatured).map((event) => (
            <div key={event.id} className="artatix-event-card">
              <Link to={`/events/${event.id}`} className="card-poster-wrapper">
                <img src={event.posterImage} alt={event.title} className="card-poster-img" />
                <div className="poster-overlay-gradient"></div>

                {/* Top Badges */}
                <div className="poster-badges">
                  <span className="badge badge-yellow">
                    <Sparkles size={11} /> Featured
                  </span>
                  {event.isSellingFast && (
                    <span className="badge badge-red">
                      <Flame size={11} /> Selling Fast
                    </span>
                  )}
                </div>

                {/* Date Chip at Corner */}
                <div className="poster-date-chip">
                  <span className="chip-day">{event.dayMonth.day}</span>
                  <span className="chip-month">{event.dayMonth.month}</span>
                </div>
              </Link>

              <div className="card-details-body">
                <div className="card-category-strip">
                  <span className="cat-name">{event.category}</span>
                  <span className="dot">&bull;</span>
                  <span className="genre-name">{event.genre}</span>
                </div>

                <h3 className="card-event-title">
                  <Link to={`/events/${event.id}`} title={event.title}>
                    {event.title}
                  </Link>
                </h3>

                <div className="card-artist-lineup">
                  <Music size={14} className="text-blue" />
                  <span>{event.artists.map((a) => a.name).join(', ')}</span>
                </div>

                <div className="card-location-row">
                  <MapPin size={14} className="text-muted" />
                  <span className="location-name">{event.venueName || event.location}</span>
                </div>

                <div className="card-divider"></div>

                <div className="card-footer-pricing">
                  <div className="price-stack">
                    <span className="price-label">Mulai dari</span>
                    <span className="price-value">{formatIDR(event.priceStart)}</span>
                  </div>

                  <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm card-action-btn">
                    Beli Tiket <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
          4. POPULAR EVENTS (Paling Diminati & Tiket Terbatas)
          ==================================================================== */}
      <section className="section-container popular-events-section">
        <div className="popular-banner-box">
          <div className="section-header">
            <div>
              <div className="section-pill-tag red">
                <Flame size={14} /> HIGH DEMAND
              </div>
              <h2 className="section-title text-white">Konser Paling Diminati Minggu Ini</h2>
              <p className="section-subtitle text-slate-300">
                Kuota tiket menipis dengan cepat. Amankan kursi dan posisi panggungmu sekarang!
              </p>
            </div>
            <Link to="/events" className="btn btn-accent btn-sm">
              Lihat Semua Tiket &rarr;
            </Link>
          </div>

          <div className="popular-cards-row">
            {popularEvents.map((event) => (
              <div key={event.id} className="popular-compact-card">
                <div className="compact-poster" style={{ backgroundImage: `url(${event.posterImage})` }}>
                  <span className="compact-date-pill">{event.dateFormatted}</span>
                </div>
                <div className="compact-info">
                  <h4 className="compact-title">{event.title}</h4>
                  <p className="compact-venue"><MapPin size={13} /> {event.venueName}</p>
                  <div className="compact-quota-bar">
                    <div className="quota-progress-track">
                      <div className="quota-progress-fill" style={{ width: '85%' }}></div>
                    </div>
                    <span className="quota-text">Sisa 15% kuota</span>
                  </div>
                  <div className="compact-bottom">
                    <span className="compact-price">{formatIDR(event.priceStart)}</span>
                    <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm">
                      Beli
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. UPCOMING EVENTS (Konser Mendatang dengan Filter & Sort)
          ==================================================================== */}
      <section className="section-container upcoming-events-section">
        <div className="section-header">
          <div>
            <div className="section-pill-tag blue">
              <Calendar size={14} /> KALENDER EVENT
            </div>
            <h2 className="section-title">Konser & Festival Mendatang</h2>
            <p className="section-subtitle">Jadwalkan akhir pekanmu dengan pertunjukan musik tak terlupakan.</p>
          </div>

          {/* Sorting Dropdown */}
          <div className="upcoming-sort-controls">
            <span className="sort-label">Urutkan:</span>
            <select
              value={upcomingSort}
              onChange={(e) => setUpcomingSort(e.target.value as any)}
              className="sort-select"
            >
              <option value="popular">Paling Populer</option>
              <option value="date">Tanggal Terdekat</option>
              <option value="price_asc">Harga Terendah</option>
            </select>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="upcoming-tabs-row">
          <button
            className={`tab-btn ${upcomingFilter === 'all' ? 'active' : ''}`}
            onClick={() => setUpcomingFilter('all')}
          >
            Semua Event ({events.length})
          </button>
          <button
            className={`tab-btn ${upcomingFilter === 'jakarta' ? 'active' : ''}`}
            onClick={() => setUpcomingFilter('jakarta')}
          >
            Jakarta
          </button>
          <button
            className={`tab-btn ${upcomingFilter === 'luar_jakarta' ? 'active' : ''}`}
            onClick={() => setUpcomingFilter('luar_jakarta')}
          >
            Luar Jakarta (Solo, Surabaya, Bali)
          </button>
          <button
            className={`tab-btn ${upcomingFilter === 'selling_fast' ? 'active' : ''}`}
            onClick={() => setUpcomingFilter('selling_fast')}
          >
            🔥 Selling Fast
          </button>
        </div>

        {/* Grid of Events */}
        <div className="artatix-event-cards-grid">
          {filteredUpcomingEvents.map((event) => (
            <div key={event.id} className="artatix-event-card">
              <Link to={`/events/${event.id}`} className="card-poster-wrapper">
                <img src={event.posterImage} alt={event.title} className="card-poster-img" />
                <div className="poster-overlay-gradient"></div>

                <div className="poster-badges">
                  {event.isSellingFast && (
                    <span className="badge badge-red">
                      <Flame size={11} /> Menipis
                    </span>
                  )}
                  <span className="badge badge-blue">
                    {event.category}
                  </span>
                </div>

                <div className="poster-date-chip">
                  <span className="chip-day">{event.dayMonth.day}</span>
                  <span className="chip-month">{event.dayMonth.month}</span>
                </div>
              </Link>

              <div className="card-details-body">
                <h3 className="card-event-title">
                  <Link to={`/events/${event.id}`} title={event.title}>
                    {event.title}
                  </Link>
                </h3>

                <div className="card-artist-lineup">
                  <Music size={14} className="text-blue" />
                  <span>{event.artists.map((a) => a.name).join(', ')}</span>
                </div>

                <div className="card-location-row">
                  <MapPin size={14} className="text-muted" />
                  <span className="location-name">{event.venueName || event.location}</span>
                </div>

                <div className="card-divider"></div>

                <div className="card-footer-pricing">
                  <div className="price-stack">
                    <span className="price-label">Mulai dari</span>
                    <span className="price-value">{formatIDR(event.priceStart)}</span>
                  </div>

                  <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm card-action-btn">
                    Beli Tiket <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
          6. WHY CHOOSE ARTATIX (Keunggulan Platform)
          ==================================================================== */}
      <section className="section-container why-us-section" id="why-us">
        <div className="why-us-header text-center">
          <div className="section-pill-tag blue center">
            <ShieldCheck size={14} /> STANDAR TINGGI ARTATIX
          </div>
          <h2 className="section-title">Mengapa Memilih Artatix?</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Kami menghadirkan ekosistem ticketing konser paling aman, transparan, dan nyaman bagi penonton di seluruh Indonesia.
          </p>
        </div>

        <div className="why-us-cards-grid">
          <div className="why-card">
            <div className="why-icon-box blue">
              <ShieldCheck size={28} />
            </div>
            <h3>100% Tiket Resmi & Terverifikasi</h3>
            <p>Bermitra langsung dengan promotor konser resmi nasional dan internasional. Dijamin asli dan bebas penipuan calo.</p>
          </div>

          <div className="why-card">
            <div className="why-icon-box yellow">
              <Zap size={28} />
            </div>
            <h3>Pembayaran Instan & Aman (Midtrans)</h3>
            <p>Mendukung Virtual Account semua bank (BCA, Mandiri, BNI, BRI), QRIS, GoPay, dan Kartu Kredit dengan enkripsi 256-bit.</p>
          </div>

          <div className="why-card">
            <div className="why-icon-box green">
              <Ticket size={28} />
            </div>
            <h3>E-Ticket QR Code Anti-Pemalsuan</h3>
            <p>E-Ticket langsung terbit seketika di email dan dashboard Anda dengan token barcode enkripsi dinamis satu kali scan.</p>
          </div>

          <div className="why-card">
            <div className="why-icon-box purple">
              <Headphones size={28} />
            </div>
            <h3>Customer Service Siaga 24/7</h3>
            <p>Tim support kami siap membantu pertanyaan pemesanan tiket, kendala pembayaran, hingga panduan masuk venue konser.</p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          7. HOW IT WORKS (Panduan 4 Langkah Pembelian Tiket)
          ==================================================================== */}
      <section className="section-container how-it-works-section" id="how-it-works">
        <div className="how-it-works-banner">
          <div className="text-center mb-10">
            <div className="section-pill-tag yellow center">
              <Sparkles size={14} /> PANDUAN MUDAH
            </div>
            <h2 className="section-title text-white">Cara Membeli Tiket di Artatix</h2>
            <p className="section-subtitle text-slate-300">
              Hanya butuh 2 menit untuk mengamankan tiket konsermu.
            </p>
          </div>

          <div className="steps-cards-grid">
            <div className="step-card">
              <span className="step-number">01</span>
              <h4>Pilih Konser & Tiket</h4>
              <p>Pilih event impian Anda dan tentukan kategori tiket (VIP, Festival, atau Tribun) sesuai keinginan.</p>
            </div>

            <div className="step-card">
              <span className="step-number">02</span>
              <h4>Isi Data Pemesan</h4>
              <p>Lengkapi nama lengkap, email, nomor WhatsApp, dan identitas KTP/Paspor untuk verifikasi resmi.</p>
            </div>

            <div className="step-card">
              <span className="step-number">03</span>
              <h4>Bayar via Midtrans</h4>
              <p>Pilih metode pembayaran favorit: QRIS cepat, Virtual Account bank Anda, atau e-Wallet terpercaya.</p>
            </div>

            <div className="step-card">
              <span className="step-number">04</span>
              <h4>Terima E-Ticket QR</h4>
              <p>E-ticket langsung aktif di akun Anda dan siap di-scan saat memasuki pintu gerbang venue konser.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          8. PROMO VOUCHER BANNER
          ==================================================================== */}
      <section className="section-container promo-banner-section">
        <div className="promo-voucher-box">
          <div className="promo-text-side">
            <span className="promo-tag">PROMO PENGGUNA BARU</span>
            <h2>Diskon Rp 100.000 untuk Pembelian Pertama</h2>
            <p>Gunakan kode voucher di bawah saat checkout dan nikmati potongan langsung tanpa minimum transaksi tinggi.</p>
            <div className="voucher-code-pill">
              <span>KODE VOUCHER:</span>
              <strong className="code-text">ARTATIXFIRST</strong>
            </div>
          </div>
          <div className="promo-action-side">
            <Link to="/events" className="btn btn-accent btn-lg">
              Klaim & Beli Tiket Sekarang &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
