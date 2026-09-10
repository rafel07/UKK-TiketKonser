import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Clock, Tag, Users, CheckCircle, ShieldCheck, Info, X } from 'lucide-react';
import './EventDetail.css';
import { useAuth } from '../../context/AuthContext';

const MOCK_EVENTS: Record<string, any> = {
  '1': { title: 'Konser Nasyid Nostalgia', date: '10 OKTOBER 2026', time: '19:00 WIB', location: 'JAKARTA', image: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=1200&auto=format&fit=crop', price: '150.000' },
  '2': { title: 'Ajang Pencarian Bakat 2026', date: '25 OKTOBER 2026', time: '18:00 WIB', location: 'BANDUNG', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop', price: '200.000' },
  '3': { title: 'AMMARUL VS JEKA - COMBAT SHOWBIZ 2026', date: '29 AGUSTUS 2026', time: '19:00 WIB', location: 'TENNIS INDOOR SENAYAN, JAKARTA', image: 'https://images.unsplash.com/photo-1559815039-44d32a9e530f?q=80&w=1200&auto=format&fit=crop', price: '500.000' },
  '4': { title: 'Lara Fest 3-OCT-26', date: '03 OKTOBER 2026', time: '15:00 WIB', location: 'SURABAYA', image: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=1200&auto=format&fit=crop', price: '350.000' },
  '5': { title: 'Teater Musikal Laskar Pelangi', date: '15 NOVEMBER 2026', time: '19:30 WIB', location: 'JAKARTA', image: 'https://images.unsplash.com/photo-1507676184212-d0330a15233c?q=80&w=1200&auto=format&fit=crop', price: '450.000' },
  '6': { title: 'Standup Comedy Tour', date: '20 DESEMBER 2026', time: '20:00 WIB', location: 'BALI', image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?q=80&w=1200&auto=format&fit=crop', price: '250.000' }
};

const PAYMENTS = [
  { id: 'bca', name: 'BCA Virtual Account' },
  { id: 'mandiri', name: 'Mandiri Virtual Account' },
  { id: 'gopay', name: 'GoPay' },
  { id: 'qris', name: 'QRIS' },
];

export function EventDetail() {
  const { id } = useParams();
  
  const eventBase = MOCK_EVENTS[id || '3'] || MOCK_EVENTS['3'];
  
  const event = {
    ...eventBase,
    id,
    title: id === '1' ? 'Konser Nasyid Nostalgia' : 'AMMARUL VS JEKA - COMBAT SHOWBIZ 2026',
    date: '29 AGUSTUS 2026',
    time: '19:00 WIB - Selesai',
    location: 'TENNIS INDOOR SENAYAN, JAKARTA',
    description: 'Pertarungan abad ini yang paling ditunggu-tunggu! Ammarul dan Jeka akan bertanding dalam ring Combat Showbiz 2026. Selain pertandingan utama, akan ada pertunjukan musik spektakuler dari artis papan atas. Jangan lewatkan kesempatan untuk menyaksikan sejarah secara langsung!',
    image: id === '1' ? 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1200&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=1200&auto=format&fit=crop',
    organizer: 'TixY Entertainment',
    categories: ['Olahraga', 'Hiburan'],
    artists: [
      { name: 'Bintang Utama', role: 'Main Performer', image: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?q=80&w=150&auto=format&fit=crop' },
      { name: 'Special Guest', role: 'Guest Star', image: 'https://images.unsplash.com/photo-1516280440502-85f580210777?q=80&w=150&auto=format&fit=crop' }
    ],
    mapImage: 'https://images.unsplash.com/photo-1576085898323-218337e3e43c?q=80&w=800&auto=format&fit=crop',
    tickets: [
      { id: 1, name: 'VIP Ring Side', price: '2.500.000', status: 'available', benefits: ['Akses VVIP', 'Snack & Minuman', 'Kursi Terdepan', 'Meet & Greet'] },
      { id: 2, name: 'Tribune A', price: eventBase.price, status: 'available', benefits: ['Kursi Bernomor', 'Pemandangan Jelas'] },
      { id: 3, name: 'Tribune B', price: '500.000', status: 'sold_out', benefits: ['Kursi Bebas', 'Akses Umum'] },
      { id: 4, name: 'Festival (Standing)', price: '350.000', status: 'available', benefits: ['Area Berdiri', 'Paling Meriah'] },
    ]
  };

  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>('qris');
  const [showQrisModal, setShowQrisModal] = useState(false);

  const handlePilihTiket = (ticket: any) => {
    setSelectedTicket(ticket);
    const targetUrl = `/events/${id || '3'}/tickets`;
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(targetUrl)}`);
      return;
    }
    navigate(targetUrl);
  };

  const handleProsesPembayaran = () => {
    setShowPaymentModal(false);
    if (paymentMethod === 'qris') {
      setShowQrisModal(true);
    } else {
      alert(`Pesanan ${selectedTicket.name} berhasil dibayar menggunakan ${paymentMethod.toUpperCase()}!`);
    }
  };

  const handleBayarQris = () => {
    setShowQrisModal(false);
    alert(`Pembayaran QRIS untuk ${selectedTicket.name} berhasil! E-Ticket telah dikirim ke email Anda.`);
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
            {event.categories.map((cat: string, i: number) => (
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
                {event.artists.map((artist: any, idx: number) => (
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
                </ul>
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
                {event.tickets.map((ticket: any) => (
                  <div key={ticket.id} className={`ticket-item ${ticket.status === 'sold_out' ? 'sold-out' : ''}`}>
                    <div className="ticket-header">
                      <h4>{ticket.name}</h4>
                      <p className="ticket-price">Rp {ticket.price}</p>
                    </div>
                    <ul className="ticket-benefits">
                      {ticket.benefits.map((ben: string, idx: number) => (
                        <li key={idx}><CheckCircle size={14} className="text-success" /> {ben}</li>
                      ))}
                    </ul>
                    {ticket.status === 'available' ? (
                      <button className="btn btn-primary w-100 mt-4" onClick={() => handlePilihTiket(ticket)}>Pilih Tiket</button>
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

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-card">
            <div className="modal-header">
              <h3>Pilih Metode Pembayaran</h3>
              <button className="close-btn" onClick={() => setShowPaymentModal(false)}><X size={24} /></button>
            </div>
            <div className="payment-modal-body">
              <p className="mb-4">Tiket: <strong>{selectedTicket?.name}</strong> (Rp {selectedTicket?.price})</p>
              
              <div className="payment-options">
                {PAYMENTS.map(p => (
                  <label key={p.id} className={`payment-option ${paymentMethod === p.id ? 'selected' : ''}`}>
                    <input 
                      type="radio" 
                      name="payment" 
                      value={p.id}
                      checked={paymentMethod === p.id}
                      onChange={() => setPaymentMethod(p.id)}
                    />
                    <span>{p.name}</span>
                  </label>
                ))}
              </div>
              
              <button className="btn btn-primary w-100 mt-4" onClick={handleProsesPembayaran}>
                Lanjutkan Pembayaran
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QRIS Modal */}
      {showQrisModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-card qris-modal">
            <div className="modal-header">
              <h3>Pembayaran QRIS</h3>
              <button className="close-btn" onClick={() => setShowQrisModal(false)}><X size={24} /></button>
            </div>
            <div className="qris-body text-center">
              <p className="text-secondary mb-4">Scan QR Code di bawah ini menggunakan aplikasi M-Banking atau e-Wallet Anda.</p>
              <div className="qr-box">
                <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" alt="QRIS" className="qr-img" />
                <span className="qris-badge">QRIS</span>
              </div>
              <div className="qris-amount mt-4 mb-4">
                <p className="text-secondary">Total Pembayaran</p>
                <h2 className="text-gradient">Rp {selectedTicket?.price}</h2>
              </div>
              <button className="btn btn-success w-100" style={{background: '#10b981', color: '#fff'}} onClick={handleBayarQris}>
                Simulasi: Saya Sudah Bayar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
