import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Clock, Tag, Users, CheckCircle, ShieldCheck, Info } from 'lucide-react';
import './EventDetail.css';

export function EventDetail() {
  const { id } = useParams();

  // Mock data fetching based on id
  const event = {
    id,
    title: id === '1' ? 'Konser Nasyid Nostalgia' : 'AMMARUL VS JEKA - COMBAT SHOWBIZ 2026',
    date: '29 AGUSTUS 2026',
    time: '19:00 WIB - Selesai',
    location: 'TENNIS INDOOR SENAYAN, JAKARTA',
    description: 'Pertarungan abad ini yang paling ditunggu-tunggu! Ammarul dan Jeka akan bertanding dalam ring Combat Showbiz 2026. Selain pertandingan utama, akan ada pertunjukan musik spektakuler dari artis papan atas. Jangan lewatkan kesempatan untuk menyaksikan sejarah secara langsung!',
    image: id === '1' ? 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1200&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=1200&auto=format&fit=crop',
    organizer: 'GerrTiket Entertainment',
    categories: ['Olahraga', 'Hiburan'],
    artists: [
      { name: 'Ammarul', role: 'Main Fighter', image: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?q=80&w=150&auto=format&fit=crop' },
      { name: 'Jeka', role: 'Challenger', image: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150&auto=format&fit=crop' },
      { name: 'DJ Snake', role: 'Guest Star', image: 'https://images.unsplash.com/photo-1516280440502-85f580210777?q=80&w=150&auto=format&fit=crop' }
    ],
    mapImage: 'https://images.unsplash.com/photo-1576085898323-218337e3e43c?q=80&w=800&auto=format&fit=crop',
    tickets: [
      { id: 1, name: 'VIP Ring Side', price: '2.500.000', status: 'available', benefits: ['Akses VVIP', 'Snack & Minuman', 'Kursi Terdepan', 'Meet & Greet'] },
      { id: 2, name: 'Tribune A', price: '850.000', status: 'available', benefits: ['Kursi Bernomor', 'Pemandangan Jelas'] },
      { id: 3, name: 'Tribune B', price: '500.000', status: 'sold_out', benefits: ['Kursi Bebas', 'Akses Umum'] },
      { id: 4, name: 'Festival (Standing)', price: '350.000', status: 'available', benefits: ['Area Berdiri', 'Paling Meriah'] },
    ]
  };

  return (
    <div className="event-detail-page">
      {/* Hero Banner Detail */}
      <div className="detail-hero" style={{ backgroundImage: `url(${event.image})` }}>
        <div className="detail-overlay"></div>
        <div className="detail-hero-content">
          <Link to="/" className="back-btn glass">
            <ArrowLeft size={20} /> Kembali
          </Link>
          <div className="event-tags">
            {event.categories.map((cat, i) => (
              <span key={i} className="tag">{cat}</span>
            ))}
          </div>
          <h1 className="detail-title">{event.title}</h1>
        </div>
      </div>

      <div className="detail-container">
        <div className="detail-grid">
          {/* Kolom Kiri: Info & Deskripsi */}
          <div className="detail-main">
            <div className="glass-card info-card">
              <div className="info-item">
                <div className="info-icon"><Calendar size={24} /></div>
                <div>
                  <h4>Tanggal</h4>
                  <p>{event.date}</p>
                </div>
              </div>
              <div className="info-item">
                <div className="info-icon"><Clock size={24} /></div>
                <div>
                  <h4>Waktu</h4>
                  <p>{event.time}</p>
                </div>
              </div>
              <div className="info-item">
                <div className="info-icon"><MapPin size={24} /></div>
                <div>
                  <h4>Lokasi</h4>
                  <p>{event.location}</p>
                </div>
              </div>
              <div className="info-item">
                <div className="info-icon"><Users size={24} /></div>
                <div>
                  <h4>Penyelenggara</h4>
                  <p>{event.organizer}</p>
                </div>
              </div>
            </div>

            {/* Pengisi Acara */}
            <div className="glass-card mt-6">
              <h3 className="section-title">Bintang Tamu & Pengisi Acara</h3>
              <div className="artist-list">
                {event.artists.map((artist, idx) => (
                  <div key={idx} className="artist-item">
                    <img src={artist.image} alt={artist.name} className="artist-img" />
                    <div className="artist-info">
                      <h4>{artist.name}</h4>
                      <p>{artist.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card mt-6">
              <h3 className="section-title flex items-center gap-2"><Info size={20}/> Deskripsi Event</h3>
              <div className="description-content">
                <p>{event.description}</p>
                <br/>
                <h4>Syarat & Ketentuan:</h4>
                <ul>
                  <li>Tiket yang sudah dibeli tidak dapat dikembalikan atau ditukar (Non-refundable).</li>
                  <li>Wajib membawa ID Asli (KTP/SIM/Paspor) sesuai dengan nama pemesan saat penukaran tiket.</li>
                  <li>Satu tiket hanya berlaku untuk satu orang untuk satu kali masuk.</li>
                  <li>Dilarang membawa senjata tajam, obat-obatan terlarang, atau barang berbahaya lainnya.</li>
                  <li>Penyelenggara berhak menolak masuk pengunjung yang melanggar aturan.</li>
                </ul>
              </div>
            </div>

            {/* Denah Lokasi */}
            <div className="glass-card mt-6">
              <h3 className="section-title flex items-center gap-2"><MapPin size={20}/> Denah Lokasi / Seating Plan</h3>
              <div className="venue-map-container mt-4">
                <img src={event.mapImage} alt="Denah Lokasi" className="venue-map-img" />
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Pilihan Tiket */}
          <div className="detail-sidebar">
            <div className="glass-card ticket-card-container">
              <h3 className="section-title flex items-center gap-2">
                <Tag size={20} className="text-warning" /> Pilih Tiket Anda
              </h3>
              
              <div className="ticket-list">
                {event.tickets.map((ticket) => (
                  <div key={ticket.id} className={`ticket-item ${ticket.status === 'sold_out' ? 'sold-out' : ''}`}>
                    <div className="ticket-header">
                      <h4>{ticket.name}</h4>
                      <p className="ticket-price">Rp {ticket.price}</p>
                    </div>
                    <ul className="ticket-benefits">
                      {ticket.benefits.map((ben, idx) => (
                        <li key={idx}><CheckCircle size={14} className="text-success" /> {ben}</li>
                      ))}
                    </ul>
                    {ticket.status === 'available' ? (
                      <button className="btn btn-primary w-100 mt-4">Pilih Tiket</button>
                    ) : (
                      <button className="btn btn-secondary w-100 mt-4" disabled>Habis Terjual</button>
                    )}
                  </div>
                ))}
              </div>

              <div className="guarantee-box">
                <ShieldCheck size={20} className="text-info" />
                <span>Transaksi Aman & Terlindungi 100%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
