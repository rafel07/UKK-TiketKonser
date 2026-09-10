import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

export function OrganizerEventEdit() {
  const { eventId: _ } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    eventName: 'Festival Jazz Night 2026',
    slug: 'festival-jazz-night-2026',
    category: 'Konser Musik',
    venue: 'Jakarta Convention Center',
    city: 'Jakarta',
    date: '2026-10-15',
    startTime: '19:00',
    endTime: '23:00',
    description: 'Festival jazz terbesar di Indonesia dengan artis internasional',
    image: '',
  });

  const updateField = (field: string, value: string) => setForm((current) => ({ ...current, [field]: value }));

  const handleSave = () => {
    alert('Event berhasil diperbarui!');
    navigate('/organizer/events');
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate('/organizer/events')} style={{ border: 'none', background: 'transparent', color: '#3b82f6', cursor: 'pointer', padding: 0 }}>
          <ArrowLeft size={20} />
        </button>
        <h2 style={{ margin: 0 }}>Edit Event</h2>
      </div>

      <div className="glass-card" style={{ display: 'grid', gap: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label className="form-label">Nama Event</label>
            <input className="form-control" value={form.eventName} onChange={(e) => updateField('eventName', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Slug</label>
            <input className="form-control" value={form.slug} onChange={(e) => updateField('slug', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label className="form-label">Kategori</label>
            <select className="form-control" value={form.category} onChange={(e) => updateField('category', e.target.value)}>
              <option>Konser Musik</option>
              <option>Festival</option>
              <option>Seminar</option>
              <option>Olahraga</option>
              <option>Atraksi</option>
            </select>
          </div>
          <div>
            <label className="form-label">Kota</label>
            <input className="form-control" value={form.city} onChange={(e) => updateField('city', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="form-label">Deskripsi Event</label>
          <textarea className="form-control" rows={5} value={form.description} onChange={(e) => updateField('description', e.target.value)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div>
            <label className="form-label">Tanggal</label>
            <input type="date" className="form-control" value={form.date} onChange={(e) => updateField('date', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Jam Mulai</label>
            <input type="time" className="form-control" value={form.startTime} onChange={(e) => updateField('startTime', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Jam Berakhir</label>
            <input type="time" className="form-control" value={form.endTime} onChange={(e) => updateField('endTime', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="form-label">Venue / Lokasi</label>
          <input className="form-control" value={form.venue} onChange={(e) => updateField('venue', e.target.value)} />
        </div>

        <div>
          <label className="form-label">Gambar Event</label>
          <input type="file" className="form-control" accept="image/*" />
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          <h3>Tipe Tiket</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
            <div>
              <label className="form-label">Nama Tipe</label>
              <input className="form-control" defaultValue="VIP Ring Side" />
            </div>
            <div>
              <label className="form-label">Harga</label>
              <input className="form-control" defaultValue="Rp 2.500.000" />
            </div>
            <div>
              <label className="form-label">Kuota</label>
              <input className="form-control" defaultValue="100" />
            </div>
            <div>
              <label className="form-label">Status</label>
              <select className="form-control">
                <option>Aktif</option>
                <option>Nonaktif</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
            <div>
              <label className="form-label">Nama Tipe</label>
              <input className="form-control" defaultValue="Tribune A" />
            </div>
            <div>
              <label className="form-label">Harga</label>
              <input className="form-control" defaultValue="Rp 200.000" />
            </div>
            <div>
              <label className="form-label">Kuota</label>
              <input className="form-control" defaultValue="500" />
            </div>
            <div>
              <label className="form-label">Status</label>
              <select className="form-control">
                <option>Aktif</option>
                <option>Nonaktif</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={handleSave} className="btn btn-primary" style={{ width: 180 }}>
            Simpan Perubahan
          </button>
          <button onClick={() => navigate('/organizer/events')} className="btn btn-secondary" style={{ width: 180 }}>
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
