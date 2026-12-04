import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ticket, Plus, Pencil, Trash2, X, CheckCircle2, XCircle, ShoppingBag } from 'lucide-react';
import {
  concertApi,
  extractErrorMessage,
  formatDateTimeID,
  formatIDR,
  type EventRecord,
  type TicketRecord,
} from '../../services/concertApi';

export function AdminTicketsPage() {
  const [activeTab, setActiveTab] = useState<'tickets' | 'orders'>('tickets');
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [buyers, setBuyers] = useState<Array<{ id: number; name: string; email: string; role: string }>>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedCatId, setSelectedCatId] = useState('');
  const [holderName, setHolderName] = useState('');
  const [quantity, setQuantity] = useState('1');

  const [editTicket, setEditTicket] = useState<TicketRecord | null>(null);
  const [editHolderName, setEditHolderName] = useState('');
  const [editStatus, setEditStatus] = useState<'VALID' | 'USED' | 'CANCELLED'>('VALID');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ticketList, orderList, eventList, buyerList] = await Promise.all([
        concertApi.getAdminTickets(),
        concertApi.getAdminOrders(),
        concertApi.getEvents(),
        concertApi.getSelectableBuyers(),
      ]);
      setTickets(ticketList);
      setOrders(orderList);
      setEvents(eventList);
      setBuyers(buyerList);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memuat data tiket dan pesanan'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openCreateModal = () => {
    const firstBuyer = buyers[0];
    const firstEv = events.find((e) => e.ticketCategories.length > 0) || events[0];
    setSelectedUserId(firstBuyer ? String(firstBuyer.id) : '');
    setSelectedEventId(firstEv ? String(firstEv.id) : '');
    setSelectedCatId(firstEv?.ticketCategories[0] ? String(firstEv.ticketCategories[0].id) : '');
    setHolderName(firstBuyer ? firstBuyer.name : '');
    setQuantity('1');
    setErrorMsg(null);
    setCreateOpen(true);
  };

  const handleEventChangeInCreate = (evId: string) => {
    setSelectedEventId(evId);
    const ev = events.find((e) => String(e.id) === evId);
    setSelectedCatId(ev?.ticketCategories[0] ? String(ev.ticketCategories[0].id) : '');
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await concertApi.createAdminTicket({
        userId: Number(selectedUserId),
        ticketCategoryId: Number(selectedCatId),
        holderName,
        quantity: Number(quantity),
      });
      setCreateOpen(false);
      setSuccessMsg('Tiket baru berhasil diterbitkan ke database.');
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menerbitkan tiket'));
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (t: TicketRecord) => {
    setEditTicket(t);
    setEditHolderName(t.holder_name || t.user_name || '');
    setEditStatus(t.status);
    setErrorMsg(null);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTicket) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await concertApi.updateAdminTicket(editTicket.id, {
        holderName: editHolderName,
        status: editStatus,
      });
      setEditTicket(null);
      setSuccessMsg(`Tiket ${editTicket.ticket_code} berhasil diperbarui.`);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memperbarui tiket'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTicket = async (t: TicketRecord) => {
    if (!window.confirm(`Yakin ingin menghapus tiket ${t.ticket_code}?`)) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.deleteAdminTicket(t.id);
      setSuccessMsg(`Tiket ${t.ticket_code} berhasil dihapus.`);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal menghapus tiket'));
    }
  };

  const handleOrderStatus = async (orderId: number, status: 'PAID' | 'CANCELLED') => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await concertApi.updateAdminOrderStatus(orderId, status);
      setSuccessMsg(`Status pesanan diperbarui menjadi ${status}.`);
      await loadData();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memperbarui status pesanan'));
    }
  };

  const filteredTickets = tickets.filter((t) => statusFilter === 'ALL' || t.status === statusFilter);
  const selectedEventObj = events.find((e) => String(e.id) === selectedEventId);

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '1.5rem 1.25rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)' }}>
            Manajemen Tiket & Pesanan
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Kelola e-ticket yang diterbitkan dan konfirmasi pesanan pembeli secara langsung.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={openCreateModal}
          disabled={events.length === 0 || buyers.length === 0}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <Plus size={18} /> Terbitkan Tiket Manual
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

      <div className="concertix-card" style={{ padding: '0.5rem', marginBottom: 20, display: 'flex', gap: 8, background: 'var(--bg-card)', width: 'fit-content' }}>
        <button
          className={`tab-btn ${activeTab === 'tickets' ? 'active' : ''}`}
          onClick={() => setActiveTab('tickets')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Ticket size={15} /> Semua Tiket ({tickets.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <ShoppingBag size={15} /> Daftar Pesanan ({orders.length})
        </button>
      </div>

      {activeTab === 'tickets' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {(['ALL', 'VALID', 'USED', 'CANCELLED'] as const).map((st) => (
              <button
                key={st}
                className={`tab-btn ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'ALL' ? 'Semua Status' : st}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="concertix-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Memuat data tiket...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="concertix-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Belum ada tiket pada filter ini.
            </div>
          ) : (
            <div className="concertix-card" style={{ overflowX: 'auto', background: 'var(--bg-card)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1.5px solid var(--border-light)', textAlign: 'left' }}>
                    <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Kode Tiket</th>
                    <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Event & Kategori</th>
                    <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pemegang / Pembeli</th>
                    <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Order</th>
                    <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                    <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((t) => (
                    <tr key={t.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--blue-700)' }}>
                        {t.ticket_code}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 700 }}>{t.event_title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {t.category_name} &bull; {formatIDR(t.price)}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 700 }}>{t.holder_name || t.user_name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.user_email}</div>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: '0.84rem', fontFamily: 'var(--font-mono)' }}>
                        {t.order_code}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span className={`badge ${t.status === 'VALID' ? 'badge-green' : t.status === 'USED' ? 'badge-blue' : 'badge-red'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(t)} title="Edit Tiket">
                            <Pencil size={14} />
                          </button>
                          <button
                            className="btn btn-sm"
                            style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}
                            onClick={() => handleDeleteTicket(t)}
                            title="Hapus Tiket"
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
        </>
      )}

      {activeTab === 'orders' && (
        <div className="concertix-card" style={{ overflowX: 'auto', background: 'var(--bg-card)' }}>
          {orders.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Belum ada pesanan tiket dari pembeli.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid var(--border-light)', textAlign: 'left' }}>
                  <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Kode Order</th>
                  <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pembeli</th>
                  <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Item Tiket</th>
                  <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total</th>
                  <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                  <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--blue-700)' }}>{ord.order_code}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{formatDateTimeID(ord.created_at)}</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700 }}>{ord.buyer_name || ord.user_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ord.buyer_email || ord.user_email}</div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '0.85rem' }}>
                      {(ord.items || []).map((it: any, idx: number) => (
                        <div key={idx}>
                          {it.event_title} - {it.category_name} ({it.quantity}x)
                        </div>
                      ))}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 800 }}>{formatIDR(ord.total_amount)}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className={`badge ${ord.status === 'PAID' || ord.status === 'COMPLETED' ? 'badge-green' : ord.status === 'PENDING' ? 'badge-yellow' : 'badge-red'}`}>
                        {ord.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        {ord.status === 'PENDING' && (
                          <button
                            className="btn btn-sm"
                            style={{ background: 'var(--success-bg)', color: 'var(--success)' }}
                            onClick={() => handleOrderStatus(ord.id, 'PAID')}
                            title="Konfirmasi Lunas & Terbitkan Tiket"
                          >
                            <CheckCircle2 size={14} /> Konfirmasi
                          </button>
                        )}
                        {(ord.status === 'PENDING' || ord.status === 'PAID') && (
                          <button
                            className="btn btn-sm"
                            style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}
                            onClick={() => handleOrderStatus(ord.id, 'CANCELLED')}
                            title="Batalkan Pesanan"
                          >
                            <XCircle size={14} /> Batalkan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {createOpen &&
        createPortal(
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '24px 16px', overflowY: 'auto' }}
            onClick={() => setCreateOpen(false)}
          >
            <div className="concertix-card" style={{ width: '100%', maxWidth: 500, margin: 'auto', padding: '1.75rem', background: 'var(--bg-card)', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>Terbitkan Tiket Manual</h2>
              <button type="button" onClick={() => setCreateOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Akun Pembeli *</label>
                <select
                  required
                  className="form-control"
                  value={selectedUserId}
                  onChange={(e) => {
                    setSelectedUserId(e.target.value);
                    const found = buyers.find((b) => String(b.id) === e.target.value);
                    if (found) setHolderName(found.name);
                  }}
                >
                  <option value="">-- Pilih User --</option>
                  {buyers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.email}) - {b.role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Event *</label>
                <select
                  required
                  className="form-control"
                  value={selectedEventId}
                  onChange={(e) => handleEventChangeInCreate(e.target.value)}
                >
                  <option value="">-- Pilih Event --</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>{ev.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Kategori Tiket *</label>
                <select
                  required
                  className="form-control"
                  value={selectedCatId}
                  onChange={(e) => setSelectedCatId(e.target.value)}
                >
                  <option value="">-- Pilih Kategori --</option>
                  {(selectedEventObj?.ticketCategories || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} - {formatIDR(c.price)} (Sisa: {c.available})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">Nama Pemegang Tiket</label>
                  <input
                    type="text"
                    className="form-control"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label">Jumlah *</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    required
                    className="form-control"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={submitting || !selectedCatId}>
                  {submitting ? 'Memproses...' : 'Terbitkan Tiket'}
                </button>
              </div>
            </form>
            </div>
          </div>,
          document.body
        )}

      {editTicket &&
        createPortal(
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '24px 16px', overflowY: 'auto' }}
            onClick={() => setEditTicket(null)}
          >
            <div className="concertix-card" style={{ width: '100%', maxWidth: 460, margin: 'auto', padding: '1.75rem', background: 'var(--bg-card)', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>Edit Tiket {editTicket.ticket_code}</h2>
              <button type="button" onClick={() => setEditTicket(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="form-label">Nama Pemegang Tiket</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  value={editHolderName}
                  onChange={(e) => setEditHolderName(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Status Tiket</label>
                <select
                  className="form-control"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as 'VALID' | 'USED' | 'CANCELLED')}
                >
                  <option value="VALID">VALID</option>
                  <option value="USED">USED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditTicket(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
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

export default AdminTicketsPage;
