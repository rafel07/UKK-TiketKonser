import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Users, Ticket } from 'lucide-react';

export function OrganizerEventView() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate('/organizer/events')} style={{ border: 'none', background: 'transparent', color: '#3b82f6', cursor: 'pointer', padding: 0 }}>
          <ArrowLeft size={20} />
        </button>
        <h2 style={{ margin: 0 }}>Detail Event</h2>
      </div>

      <div className="glass-card">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
          <div style={{ background: 'rgba(59,130,246,0.1)', height: 300, borderRadius: 12, display: 'grid', placeItems: 'center', color: '#3b82f6' }}>
            <div style={{ textAlign: 'center' }}>
              <Ticket size={48} style={{ margin: '0 auto 12px' }} />
              <p>Event Image Placeholder</p>
            </div>
          </div>

          <div>
            <h2 style={{ margin: '0 0 16px' }}>Festival Jazz Night 2026</h2>

            <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <Calendar size={20} style={{ color: '#f97316', marginTop: 2 }} />
                <div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>Tanggal & Waktu</div>
                  <div style={{ color: '#e2e8f0', fontWeight: 600 }}>15 Oktober 2026, 19:00 - 23:00 WIB</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <MapPin size={20} style={{ color: '#ef4444', marginTop: 2 }} />
                <div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>Lokasi</div>
                  <div style={{ color: '#e2e8f0', fontWeight: 600 }}>Jakarta Convention Center</div>
                  <div style={{ color: '#64748b', fontSize: 12 }}>Jl. Gerbang Kemayoran No. 1, Jakarta Pusat</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <Users size={20} style={{ color: '#a855f7', marginTop: 2 }} />
                <div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>Kapasitas</div>
                  <div style={{ color: '#e2e8f0', fontWeight: 600 }}>500 Orang</div>
                  <div style={{ color: '#64748b', fontSize: 12 }}>450 Tiket Terjual (90%)</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <Ticket size={20} style={{ color: '#10b981', marginTop: 2 }} />
                <div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>Status</div>
                  <span style={{ padding: '0.25rem 0.75rem', borderRadius: 4, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontSize: 12, fontWeight: 600, display: 'inline-block' }}>
                    Aktif
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => navigate(`/organizer/events/${eventId}/edit`)}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                Edit Event
              </button>
              <button
                onClick={() => navigate(`/organizer/events/${eventId}/analytics`)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Lihat Analytics
              </button>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #334155', paddingTop: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Deskripsi Event</h3>
          <p style={{ color: '#cbd5e1', lineHeight: 1.6 }}>
            Festival jazz terbesar di Indonesia dengan menghadirkan artis-artis jazz terkenal dari dalam dan luar negeri. Nikmati pengalaman musik live yang tak terlupakan dengan sound system berkualitas tinggi dan venue yang nyaman.
            <br />
            <br />
            Event ini menghadirkan berbagai pertunjukan dari jam 19:00 hingga 23:00 WIB dengan 3 stage berbeda. Food & beverage area juga tersedia untuk kenyamanan pengunjung.
          </p>
        </div>

        <div style={{ borderTop: '1px solid #334155', paddingTop: 24, marginTop: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Tipe Tiket</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            {[
              { type: 'VIP Ring Side', price: 2500000, sold: 98, total: 100 },
              { type: 'Tribune A', price: 200000, sold: 245, total: 300 },
              { type: 'Bleachers', price: 100000, sold: 107, total: 200 },
            ].map((ticket) => (
              <div key={ticket.type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, background: 'rgba(148,163,184,0.05)', borderRadius: 8 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{ticket.type}</div>
                  <div style={{ color: '#94a3b8', fontSize: 13 }}>Rp {(ticket.price / 1000000).toFixed(2)}M</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#cbd5e1', fontSize: 13 }}>
                    {ticket.sold} / {ticket.total} tiket
                  </div>
                  <div style={{ color: '#10b981', fontSize: 12, fontWeight: 600 }}>
                    {Math.round((ticket.sold / ticket.total) * 100)}% terjual
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
