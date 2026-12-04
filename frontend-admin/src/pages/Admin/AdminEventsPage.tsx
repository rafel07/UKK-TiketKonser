import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Calendar, Plus, Pencil, Trash2, X, Search, MapPin, Lock, Unlock, Tags } from 'lucide-react';
import {
  concertApi,
  extractErrorMessage,
  formatDateTimeID,
  formatIDR,
  type ArtistRecord,
  type EventRecord,
} from '../../services/concertApi';

const EVENT_CATEGORIES = ['Concert', 'Music Festival', 'Pop Music', 'Rock', 'Jazz', 'EDM', 'K-Pop', 'Indie'];

const toDateTimeLocal = (isoOrDate?: string): string => {
  if (!isoOrDate) return '';
  const d = new Date(isoOrDate);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [artists, setArtists] = useState<ArtistRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventRecord | null>(null);
  const [title, setTitle] = useState('');
  const [artistId, setArtistId] = useState<string>('');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('Concert');
  const [genre, setGenre] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [saleStatus, setSaleStatus] = useState<'OPEN' | 'CLOSED'>('OPEN');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eventsData, artistsData] = await Promise.all([
        concertApi.getEvents(),
        concertApi.getArtists(),
      ]);
      setEvents(eventsData);
      setArtists(artistsData);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memuat data event'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openCreateModal = () => {
    setEditingEvent(null);
    setTitle('');
    setArtistId(artists[0] ? String(artists[0].id) : '');
    setLocation('');
    setCity('');
    setCategory('Concert');
    setGenre('');
    setEventDate('');
    setImage('');
    setDescription('');
    setSaleStatus('OPEN');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (ev: EventRecord) => {
    setEditingEvent(ev);
    setTitle(ev.title);
    setArtistId(String(ev.artist_id));
    setLocation(ev.location);
    setCity(ev.city || '');
    setCategory(ev.category || 'Concert');
    setGenre(ev.genre || '');
    setEventDate(toDateTimeLocal(ev.event_date));
    setImage(ev.image || '');
    setDescription(ev.description || '');
    setSaleStatus(ev.sale_status);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!artistId) {
      setErrorMsg('Silakan pilih artist terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title,
        artistId: Number(artistId),
        location,
        city,
        category,
        genre,
        eventDate: new Date(eventDate).toISOString(),
        image,
        description,
        saleStatus,
      };

      if (editingEvent) {
        await concertApi.updateEvent(editingEvent.id, payload);
        setSuccessMsg(`Event "${title}" berhasil diperbarui.`);
      } else {
        await concertApi.createEvent(payload);
        setSuccessMsg(`Event "${title}" berhasil ditambahkan.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menyimpan event'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSale = async (ev: EventRecord) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.toggleEventSale(ev.id);
      setSuccessMsg(`Status penjualan "${ev.title}" diubah.`);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal mengubah status penjualan'));
    }
  };

  const handleDelete = async (ev: EventRecord) => {
    if (!window.confirm(`Yakin ingin menghapus event "${ev.title}"? Semua kategori tiket terkait juga akan dihapus.`)) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.deleteEvent(ev.id);
      setSuccessMsg(`Event "${ev.title}" berhasil dihapus.`);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menghapus event'));
    }
  };

  const filtered = events.filter((ev) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      ev.title.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q) ||
      (ev.artist?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '1.5rem 1.25rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>
            Event Management
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Kelola jadwal konser & festival yang langsung ditampilkan di halaman Home pembeli.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={openCreateModal}
          disabled={artists.length === 0}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <Plus size={18} /> Tambah Event
        </button>
      </div>

      {artists.length === 0 && !loading && (
        <div className="concertix-card" style={{ padding: '1rem 1.25rem', marginBottom: 16, background: '#fffbeb', border: '1px solid #fcd34d', color: '#92400e', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>Anda belum memiliki data Artist. Buat Artist terlebih dahulu sebelum membuat Event.</span>
          <Link to="/admin/artists" className="btn btn-primary btn-sm">
            Ke Artist Management
          </Link>
        </div>
      )}

      {errorMsg && (
        <div className="concertix-card" style={{ padding: '0.85rem 1.25rem', marginBottom: 16, background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)', fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="concertix-card" style={{ padding: '0.85rem 1.25rem', marginBottom: 16, background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.3)', fontWeight: 600 }}>
          {successMsg}
        </div>
      )}

      <div className="concertix-card" style={{ padding: '1rem 1.25rem', marginBottom: 20, background: 'var(--bg-card)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Search size={18} color="var(--text-muted)" />
        <input
          type="text"
          className="form-control"
          placeholder="Cari judul event, artist, atau lokasi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ border: 'none', background: 'transparent', boxShadow: 'none', padding: 0 }}
        />
      </div>

      {loading ? (
        <div className="concertix-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Memuat data event dari database...
        </div>
      ) : filtered.length === 0 ? (
        <div className="concertix-card" style={{ padding: '3.5rem 2rem', textAlign: 'center', background: 'var(--bg-card)' }}>
          <Calendar size={44} color="var(--blue-500)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ margin: '0 0 6px' }}>Belum Ada Data Event</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Buat event konser pertama agar pembeli dapat melihatnya di halaman Home dan memesan tiket.
          </p>
          {artists.length > 0 && (
            <button className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={16} /> Tambah Event Baru
            </button>
          )}
        </div>
      ) : (
        <div className="concertix-card" style={{ overflowX: 'auto', background: 'var(--bg-card)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid var(--border-light)', textAlign: 'left' }}>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Event</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Artist</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tanggal & Lokasi</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Kategori Tiket</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ev) => {
                const totalQuota = ev.ticketCategories.reduce((s, c) => s + c.quota, 0);
                const totalSold = ev.ticketCategories.reduce((s, c) => s + c.sold, 0);
                return (
                  <tr key={ev.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={ev.image || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=300&auto=format&fit=crop'}
                          alt={ev.title}
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=300&auto=format&fit=crop';
                          }}
                          style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{ev.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {ev.category || 'Concert'}{ev.genre ? ` • ${ev.genre}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--blue-700)' }}>
                      {ev.artist?.name}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{formatDateTimeID(ev.event_date)}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <MapPin size={12} /> {ev.location}{ev.city ? ` (${ev.city})` : ''}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{ev.ticketCategories.length} Kategori</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {ev.min_price > 0 ? `Mulai ${formatIDR(ev.min_price)}` : 'Belum ada harga'} &bull; {totalSold}/{totalQuota} terjual
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className={`badge ${ev.sale_status === 'OPEN' ? 'badge-green' : 'badge-red'}`}>
                        {ev.sale_status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <Link
                          to={`/admin/categories?eventId=${ev.id}`}
                          className="btn btn-secondary btn-sm"
                          title="Kelola Kategori Tiket"
                        >
                          <Tags size={14} />
                        </Link>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggleSale(ev)}
                          title={ev.sale_status === 'OPEN' ? 'Tutup Penjualan' : 'Buka Penjualan'}
                        >
                          {ev.sale_status === 'OPEN' ? <Lock size={14} /> : <Unlock size={14} />}
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditModal(ev)}
                          title="Edit Event"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="btn btn-sm"
                          style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}
                          onClick={() => handleDelete(ev)}
                          title="Hapus Event"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1200,
              padding: '24px 16px',
              overflowY: 'auto',
            }}
            onClick={() => setModalOpen(false)}
          >
            <div
              className="concertix-card"
              style={{
                width: '100%',
                maxWidth: 640,
                margin: 'auto',
                padding: '1.75rem',
                background: 'var(--bg-card)',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>
                {editingEvent ? 'Edit Event' : 'Tambah Event Baru'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Judul Event *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="Contoh: Raisa Live in Concert Jakarta"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">Artist Penampil *</label>
                  <select
                    required
                    className="form-control"
                    value={artistId}
                    onChange={(e) => setArtistId(e.target.value)}
                  >
                    <option value="">-- Pilih Artist --</option>
                    {artists.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Tanggal & Jam Konser *</label>
                  <input
                    type="datetime-local"
                    required
                    className="form-control"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">Lokasi / Venue *</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="Contoh: Stadion Utama GBK"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label">Kota</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Jakarta"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">Kategori Event</label>
                  <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Genre</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Pop / Rock / Jazz"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label">Status Penjualan</label>
                  <select className="form-control" value={saleStatus} onChange={(e) => setSaleStatus(e.target.value as 'OPEN' | 'CLOSED')}>
                    <option value="OPEN">OPEN</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">URL Poster Event</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="https://..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Deskripsi Event</label>
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Deskripsi lengkap konser..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : editingEvent ? 'Simpan Perubahan' : 'Simpan Event'}
                </button>
              </div>
            </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default AdminEventsPage;
