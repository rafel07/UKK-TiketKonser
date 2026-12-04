import { useEffect, useState } from 'react';
import { ScrollText, Search, ShieldCheck, RefreshCw } from 'lucide-react';
import { concertApi, extractErrorMessage, formatDateTimeID, type SystemLogRecord } from '../../services/concertApi';

const ENTITY_TYPES = ['ALL', 'AUTH', 'USER', 'ARTIST', 'EVENT', 'TICKET_CATEGORY', 'TICKET', 'ORDER', 'SYSTEM'];

export function AdminSystemLogs() {
  const [logs, setLogs] = useState<SystemLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('ALL');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadLogs = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await concertApi.getSystemLogs({
        entityType: entityType !== 'ALL' ? entityType : undefined,
        search: search.trim() || undefined,
        limit: 100,
      });
      setLogs(res.data || []);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal memuat system logs'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLogs();
  }, [entityType]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void loadLogs();
  };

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
            System Logs
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Catatan seluruh aktivitas autentikasi, CRUD artist, event, kategori tiket, tiket, dan user secara real-time.
          </p>
        </div>

        <button className="btn btn-secondary" onClick={() => void loadLogs()} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <RefreshCw size={16} /> Refresh Logs
        </button>
      </div>

      {errorMsg && (
        <div className="concertix-card" style={{ padding: '0.85rem 1.25rem', marginBottom: 16, background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)', fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSearch}
        className="concertix-card"
        style={{ padding: '1.15rem', marginBottom: 20, background: 'var(--bg-card)', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <div style={{ flex: 1, minWidth: 220, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Search size={18} color="var(--text-muted)" />
          <input
            type="text"
            className="form-control"
            placeholder="Cari aktivitas, email, atau deskripsi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          style={{ width: 200 }}
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
        >
          {ENTITY_TYPES.map((t) => (
            <option key={t} value={t}>{t === 'ALL' ? 'Semua Entitas' : t}</option>
          ))}
        </select>

        <button type="submit" className="btn btn-primary">
          Cari
        </button>
      </form>

      <div className="concertix-card" style={{ overflowX: 'auto', background: 'var(--bg-card)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1.5px solid var(--border-light)', textAlign: 'left' }}>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Waktu</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pelaku</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Aksi</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Entitas</th>
              <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Deskripsi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                  Memuat system logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                  <ScrollText size={32} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                  <div>Belum ada log aktivitas yang cocok.</div>
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '12px 16px', fontSize: '0.82rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {formatDateTimeID(log.created_at)}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{log.user_name || log.user_email || 'System'}</div>
                    {log.user_role && (
                      <span className={`badge ${log.user_role === 'SUPERADMIN' ? 'badge-yellow' : log.user_role === 'ADMIN' ? 'badge-blue' : 'badge-green'}`} style={{ marginTop: 2 }}>
                        {log.user_role}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color: 'var(--blue-700)' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {log.entity_type || '-'}{log.entity_id ? ` #${log.entity_id}` : ''}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '0.88rem', color: 'var(--text-main)' }}>
                    {log.description}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminSystemLogs;
