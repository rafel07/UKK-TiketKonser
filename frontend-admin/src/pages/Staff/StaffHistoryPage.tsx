import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, History, QrCode } from 'lucide-react';

const MOCK_CHECKIN_HISTORY = [
  { id: 1, ticketCode: 'TIX-1001', name: 'Nadindra', ticketType: 'VIP', gate: 'Gate A', time: '18:45 WIB', status: 'SUCCESS' },
  { id: 2, ticketCode: 'TIX-0982', name: 'Dimas Anggara', ticketType: 'Festival', gate: 'Gate B', time: '18:42 WIB', status: 'SUCCESS' },
  { id: 3, ticketCode: 'TIX-0871', name: 'Siti Rahma', ticketType: 'Tribune A', gate: 'Gate C', time: '18:38 WIB', status: 'SUCCESS' },
  { id: 4, ticketCode: 'TIX-0654', name: 'Bayu Wicaksono', ticketType: 'Festival', gate: 'Gate B', time: '18:30 WIB', status: 'SUCCESS' },
  { id: 5, ticketCode: 'TIX-0432', name: 'Maya Indah', ticketType: 'VIP', gate: 'Gate A', time: '18:25 WIB', status: 'SUCCESS' },
];

export function StaffHistoryPage() {
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Link to="/staff" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={16} /> Kembali ke Dashboard
        </Link>
        <Link to="/staff/checkin" className="btn btn-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <QrCode size={16} /> Scan Tiket Baru
        </Link>
      </div>

      <div className="glass-card" style={{ padding: '2rem', borderRadius: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <History size={24} color="#FDB827" />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>
            Riwayat Check-in Petugas
          </h1>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 24 }}>
          Daftar tiket penonton yang telah berhasil divalidasi dan di-check-in oleh petugas pada sesi ini.
        </p>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Kode Tiket</th>
                <th>Nama Penonton</th>
                <th>Kategori</th>
                <th>Pintu Masuk</th>
                <th>Waktu Check-in</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_CHECKIN_HISTORY.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td><strong>{item.ticketCode}</strong></td>
                  <td>{item.name}</td>
                  <td><span className="badge" style={{ background: 'rgba(253, 184, 39, 0.15)', color: '#FDB827' }}>{item.ticketType}</span></td>
                  <td>{item.gate}</td>
                  <td style={{ color: '#cbd5e1' }}>{item.time}</td>
                  <td>
                    <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
