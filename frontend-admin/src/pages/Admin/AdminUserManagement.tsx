import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Users, Plus, Pencil, Trash2, Ban, CheckCircle2, X, ShieldCheck } from 'lucide-react';
import { concertApi, extractErrorMessage, formatDateID, type UserRecord } from '../../services/concertApi';

export function AdminUserManagement() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<'ALL' | 'SUPERADMIN' | 'ADMIN' | 'USER'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'active' | 'suspended'>('ALL');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'SUPERADMIN' | 'ADMIN' | 'USER'>('ADMIN');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await concertApi.getUsers({ limit: 100 });
      setUsers(res.data || []);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memuat daftar user'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchUsers();
  }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setPhone('');
    setRole('ADMIN');
    setPassword('');
    setIsActive(true);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (u: UserRecord) => {
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone || '');
    setRole(u.role);
    setPassword('');
    setIsActive(u.is_active);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      if (editingUser) {
        const payload: any = { name, email, phone, role, is_active: isActive };
        if (password.trim()) payload.password = password.trim();
        await concertApi.updateUser(editingUser.id, payload);
        setSuccessMsg(`User "${email}" berhasil diperbarui.`);
      } else {
        await concertApi.createUser({ name, email, phone, role, password });
        setSuccessMsg(`User "${email}" (${role}) berhasil dibuat.`);
      }
      setModalOpen(false);
      await fetchUsers();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menyimpan data user'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuspend = async (u: UserRecord) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.suspendUser(u.id);
      setSuccessMsg(`User "${u.email}" dinonaktifkan.`);
      await fetchUsers();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menonaktifkan user'));
    }
  };

  const handleActivate = async (u: UserRecord) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.activateUser(u.id);
      setSuccessMsg(`User "${u.email}" diaktifkan.`);
      await fetchUsers();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal mengaktifkan user'));
    }
  };

  const handleDelete = async (u: UserRecord) => {
    if (!window.confirm(`Yakin ingin menghapus akun "${u.email}"?`)) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.deleteUser(u.id);
      setSuccessMsg(`User "${u.email}" berhasil dihapus.`);
      await fetchUsers();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menghapus user'));
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchRole = selectedRole === 'ALL' || u.role === selectedRole;
    const matchStatus =
      selectedStatus === 'ALL' ||
      (selectedStatus === 'active' && u.is_active) ||
      (selectedStatus === 'suspended' && !u.is_active);
    return matchRole && matchStatus;
  });

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '1.5rem 1.25rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span className="badge badge-yellow" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={13} /> KHUSUS SUPERADMIN
            </span>
          </div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>
            User Management
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Kelola akun Superadmin, Admin, dan Pembeli. Admin biasa tidak dapat mengakses halaman ini.
          </p>
        </div>

        <button className="btn btn-primary" onClick={openCreateModal} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Plus size={18} /> Tambah User / Admin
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

      <div className="concertix-card" style={{ padding: '1.25rem', marginBottom: 20, background: 'var(--bg-card)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div>
          <label className="form-label">Filter Role</label>
          <select className="form-control" value={selectedRole} onChange={(e) => setSelectedRole(e.target.value as any)}>
            <option value="ALL">Semua Role</option>
            <option value="SUPERADMIN">SUPERADMIN</option>
            <option value="ADMIN">ADMIN</option>
            <option value="USER">USER (Pembeli)</option>
          </select>
        </div>

        <div>
          <label className="form-label">Filter Status</label>
          <select className="form-control" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value as any)}>
            <option value="ALL">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="suspended">Nonaktif / Suspended</option>
          </select>
        </div>
      </div>

      <div className="concertix-card" style={{ overflowX: 'auto', background: 'var(--bg-card)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1.5px solid var(--border-light)', textAlign: 'left' }}>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Nama</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email & Telepon</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Role</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Terdaftar</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                  Memuat data user dari database...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Users size={32} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                  <div>Tidak ada user yang ditemukan.</div>
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text-main)' }}>{u.name}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{u.email}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.phone || '-'}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`badge ${u.role === 'SUPERADMIN' ? 'badge-yellow' : u.role === 'ADMIN' ? 'badge-blue' : 'badge-green'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>
                      {u.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {formatDateID(u.created_at)}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(u)} title="Edit User">
                        <Pencil size={14} />
                      </button>
                      {u.is_active ? (
                        <button
                          className="btn btn-sm"
                          style={{ background: '#fff7ed', color: '#ea580c' }}
                          onClick={() => handleSuspend(u)}
                          title="Nonaktifkan User"
                        >
                          <Ban size={14} />
                        </button>
                      ) : (
                        <button
                          className="btn btn-sm"
                          style={{ background: 'var(--success-bg)', color: 'var(--success)' }}
                          onClick={() => handleActivate(u)}
                          title="Aktifkan User"
                        >
                          <CheckCircle2 size={14} />
                        </button>
                      )}
                      <button
                        className="btn btn-sm"
                        style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}
                        onClick={() => handleDelete(u)}
                        title="Hapus User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen &&
        createPortal(
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '24px 16px', overflowY: 'auto' }}
            onClick={() => setModalOpen(false)}
          >
            <div className="concertix-card" style={{ width: '100%', maxWidth: 500, margin: 'auto', padding: '1.75rem', background: 'var(--bg-card)', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>
                {editingUser ? 'Edit Akun User' : 'Tambah Akun User / Admin'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Nama Lengkap *</label>
                <input type="text" required className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
              </div>

              <div>
                <label className="form-label">Email *</label>
                <input type="email" required className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">Role *</label>
                  <select className="form-control" value={role} onChange={(e) => setRole(e.target.value as any)}>
                    <option value="ADMIN">ADMIN</option>
                    <option value="USER">USER (Pembeli)</option>
                    <option value="SUPERADMIN">SUPERADMIN</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">No. Telepon</label>
                  <input type="text" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="form-label">
                  {editingUser ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password *'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={editingUser ? 0 : 6}
                  className="form-control"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {editingUser && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                  Akun Aktif
                </label>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : editingUser ? 'Simpan Perubahan' : 'Buat Akun'}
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

export default AdminUserManagement;
