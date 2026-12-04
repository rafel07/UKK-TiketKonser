import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Mic2, Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import { concertApi, extractErrorMessage, type ArtistRecord } from '../../services/concertApi';

export function AdminArtistsPage() {
  const [artists, setArtists] = useState<ArtistRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingArtist, setEditingArtist] = useState<ArtistRecord | null>(null);
  const [name, setName] = useState('');
  const [genre, setGenre] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadArtists = async () => {
    setLoading(true);
    try {
      const data = await concertApi.getArtists();
      setArtists(data);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memuat data artist'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadArtists();
  }, []);

  const openCreateModal = () => {
    setEditingArtist(null);
    setName('');
    setGenre('');
    setDescription('');
    setImage('');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (artist: ArtistRecord) => {
    setEditingArtist(artist);
    setName(artist.name);
    setGenre(artist.genre || '');
    setDescription(artist.description || '');
    setImage(artist.image || '');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      if (editingArtist) {
        await concertApi.updateArtist(editingArtist.id, { name, genre, description, image });
        setSuccessMsg(`Artist "${name}" berhasil diperbarui.`);
      } else {
        await concertApi.createArtist({ name, genre, description, image });
        setSuccessMsg(`Artist "${name}" berhasil ditambahkan.`);
      }
      setModalOpen(false);
      await loadArtists();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menyimpan artist'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (artist: ArtistRecord) => {
    if (!window.confirm(`Yakin ingin menghapus artist "${artist.name}"?`)) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.deleteArtist(artist.id);
      setSuccessMsg(`Artist "${artist.name}" berhasil dihapus.`);
      await loadArtists();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menghapus artist'));
    }
  };

  const filtered = artists.filter((a) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      a.name.toLowerCase().includes(q) ||
      (a.genre || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '1.5rem 1.25rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>
            Artist Management
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Kelola daftar musisi / penampil yang akan muncul pada halaman Home pembeli dan pilihan Event.
          </p>
        </div>

        <button className="btn btn-primary" onClick={openCreateModal} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Plus size={18} /> Tambah Artist
        </button>
      </div>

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
          placeholder="Cari nama artist atau genre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ border: 'none', background: 'transparent', boxShadow: 'none', padding: 0 }}
        />
      </div>

      {loading ? (
        <div className="concertix-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Memuat data artist dari database...
        </div>
      ) : filtered.length === 0 ? (
        <div className="concertix-card" style={{ padding: '3.5rem 2rem', textAlign: 'center', background: 'var(--bg-card)' }}>
          <Mic2 size={44} color="var(--blue-500)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ margin: '0 0 6px' }}>Belum Ada Data Artist</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Tambahkan artist pertama Anda untuk mulai membuat event konser.
          </p>
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Tambah Artist Sekarang
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 18 }}>
          {filtered.map((artist) => (
            <div key={artist.id} className="concertix-card" style={{ overflow: 'hidden', background: 'var(--bg-card)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 180, flexShrink: 0, overflow: 'hidden', background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {artist.image ? (
                  <img
                    src={artist.image}
                    alt={artist.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <Mic2 size={48} color="#93c5fd" />
                )}
                {artist.genre && (
                  <span className="badge badge-yellow" style={{ position: 'absolute', top: 12, left: 12 }}>
                    {artist.genre}
                  </span>
                )}
                <span className="badge badge-blue" style={{ position: 'absolute', top: 12, right: 12 }}>
                  {artist.event_count ?? 0} Event
                </span>
              </div>

              <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {artist.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {artist.description || 'Belum ada deskripsi artist.'}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border-light)' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    onClick={() => openEditModal(artist)}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    className="btn btn-sm"
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      background: 'var(--danger-bg)',
                      color: 'var(--danger)',
                      border: '1px solid rgba(239,68,68,0.25)',
                    }}
                    onClick={() => handleDelete(artist)}
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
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
                {editingArtist ? 'Edit Artist' : 'Tambah Artist Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Nama Artist *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="Contoh: Raisa, Tulus, Dewa 19..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Genre Musik</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Pop, Rock, Jazz, Indie..."
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">URL Foto Artist</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="https://..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Deskripsi</label>
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Profil singkat artist..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : editingArtist ? 'Simpan Perubahan' : 'Simpan Artist'}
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

export default AdminArtistsPage;
