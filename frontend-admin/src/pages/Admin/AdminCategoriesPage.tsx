import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { Tags, Plus, Pencil, Trash2, X } from 'lucide-react';
import {
  concertApi,
  extractErrorMessage,
  formatIDR,
  type EventRecord,
  type TicketCategoryRecord,
} from '../../services/concertApi';

export function AdminCategoriesPage() {
  const [searchParams] = useSearchParams();
  const initialEventFilter = searchParams.get('eventId') || 'ALL';

  const [categories, setCategories] = useState<TicketCategoryRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [selectedEventFilter, setSelectedEventFilter] = useState<string>(initialEventFilter);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<TicketCategoryRecord | null>(null);
  const [eventId, setEventId] = useState<string>('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [quota, setQuota] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [catsData, eventsData] = await Promise.all([
        concertApi.getCategories(),
        concertApi.getEvents(),
      ]);
      setCategories(catsData);
      setEvents(eventsData);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memuat kategori tiket'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openCreateModal = () => {
    setEditingCat(null);
    const defaultEv =
      selectedEventFilter !== 'ALL'
        ? selectedEventFilter
        : events[0]
          ? String(events[0].id)
          : '';
    setEventId(defaultEv);
    setName('');
    setPrice('');
    setQuota('');
    setDescription('');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (cat: TicketCategoryRecord) => {
    setEditingCat(cat);
    setEventId(String(cat.event_id));
    setName(cat.name);
    setPrice(String(cat.price));
    setQuota(String(cat.quota));
    setDescription(cat.description || '');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!eventId) {
      setErrorMsg('Pilih event terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        eventId: Number(eventId),
        name,
        price: Number(price),
        quota: Number(quota),
        description,
      };
      if (editingCat) {
        await concertApi.updateCategory(editingCat.id, payload);
        setSuccessMsg(`Kategori "${name}" berhasil diperbarui.`);
      } else {
        await concertApi.createCategory(payload);
        setSuccessMsg(`Kategori "${name}" berhasil ditambahkan.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menyimpan kategori tiket'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat: TicketCategoryRecord) => {
    if (!window.confirm(`Yakin ingin menghapus kategori tiket "${cat.name}"?`)) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.deleteCategory(cat.id);
      setSuccessMsg(`Kategori "${cat.name}" berhasil dihapus.`);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menghapus kategori tiket'));
    }
  };

  const filtered = categories.filter((c) => {
    if (selectedEventFilter === 'ALL') return true;
    return String(c.event_id) === selectedEventFilter;
  });

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '1.5rem 1.25rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>
            Kategori Tiket Management
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Atur kategori tiket (VIP, Festival, Regular, dll), harga, dan kuota untuk masing-masing Event.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={openCreateModal}
          disabled={events.length === 0}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <Plus size={18} /> Tambah Kategori Tiket
        </button>
      </div>

      {events.length === 0 && !loading && (
        <div className="concertix-card" style={{ padding: '1rem 1.25rem', marginBottom: 16, background: '#fffbeb', border: '1px solid #fcd34d', color: '#92400e', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>Belum ada Event di database. Buat Event terlebih dahulu sebelum menambah kategori tiket.</span>
          <Link to="/admin/events" className="btn btn-primary btn-sm">
            Ke Event Management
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

      <div className="concertix-card" style={{ padding: '1rem 1.25rem', marginBottom: 20, background: 'var(--bg-card)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-muted)' }}>Filter Event:</label>
        <select
          className="form-control"
          style={{ maxWidth: 360 }}
          value={selectedEventFilter}
          onChange={(e) => setSelectedEventFilter(e.target.value)}
        >
          <option value="ALL">Semua Event ({categories.length})</option>
          {events.map((ev) => (
            <option key={ev.id} value={String(ev.id)}>{ev.title}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="concertix-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Memuat kategori tiket...
        </div>
      ) : filtered.length === 0 ? (
        <div className="concertix-card" style={{ padding: '3.5rem 2rem', textAlign: 'center', background: 'var(--bg-card)' }}>
          <Tags size={44} color="var(--blue-500)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ margin: '0 0 6px' }}>Belum Ada Kategori Tiket</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Tambahkan kategori tiket agar pembeli dapat memilih dan memesan tiket pada event terkait.
          </p>
          {events.length > 0 && (
            <button className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={16} /> Tambah Kategori Pertama
            </button>
          )}
        </div>
      ) : (
        <div className="concertix-card" style={{ overflowX: 'auto', background: 'var(--bg-card)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid var(--border-light)', textAlign: 'left' }}>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Kategori</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Event</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Harga</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Kuota / Terjual</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tersisa</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cat) => (
                <tr key={cat.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{cat.name}</div>
                    {cat.description && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{cat.description}</div>
                    )}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--blue-700)' }}>{cat.event_title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{cat.artist_name}</div>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 800, color: 'var(--text-main)' }}>
                    {formatIDR(cat.price)}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '0.9rem' }}>
                    {cat.quota} total &bull; <strong>{cat.sold}</strong> terjual
                    {Number(cat.held) > 0 ? ` (${cat.held} ditahan)` : ''}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`badge ${Number(cat.available) > 0 ? 'badge-green' : 'badge-red'}`}>
                      {cat.available} tersedia
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(cat)} title="Edit Kategori">
                        <Pencil size={14} />
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}
                        onClick={() => handleDelete(cat)}
                        title="Hapus Kategori"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
              style={{ width: '100%', maxWidth: 520, margin: 'auto', padding: '1.75rem', background: 'var(--bg-card)', maxHeight: '90vh', overflowY: 'auto' }}
              onClick={(e) => e.stopPropagation()}
            >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>
                {editingCat ? 'Edit Kategori Tiket' : 'Tambah Kategori Tiket'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Event Konser *</label>
                <select
                  required
                  className="form-control"
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                >
                  <option value="">-- Pilih Event --</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>{ev.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Nama Kategori *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="Contoh: VVIP, VIP, Festival, CAT 1..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">Harga (IDR) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    className="form-control"
                    placeholder="500000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label">Kuota Tiket *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    className="form-control"
                    placeholder="100"
                    value={quota}
                    onChange={(e) => setQuota(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Fasilitas / Keterangan</label>
                <textarea
                  rows={2}
                  className="form-control"
                  placeholder="Contoh: Akses barisan depan, free merchandise..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : editingCat ? 'Simpan Perubahan' : 'Simpan Kategori'}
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

export default AdminCategoriesPage;
