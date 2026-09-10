import { Trash2, Shield, Ban } from 'lucide-react';
import { useState } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'organizer' | 'admin';
  status: 'active' | 'suspended' | 'banned';
  registeredAt: string;
  totalOrders?: number;
}

const mockUsers: User[] = [
  {
    id: '1',
    name: 'Budi Santoso',
    email: 'budi@email.com',
    role: 'customer',
    status: 'active',
    registeredAt: '2026-01-15',
    totalOrders: 5,
  },
  {
    id: '2',
    name: 'Jazz Foundation ID',
    email: 'jazz@foundation.id',
    role: 'organizer',
    status: 'active',
    registeredAt: '2026-02-20',
  },
  {
    id: '3',
    name: 'Siti Nurhaliza',
    email: 'siti.fan@email.com',
    role: 'customer',
    status: 'suspended',
    registeredAt: '2026-03-10',
    totalOrders: 12,
  },
  {
    id: '4',
    name: 'Bali Culture Fest',
    email: 'contact@balifest.id',
    role: 'organizer',
    status: 'active',
    registeredAt: '2026-04-05',
  },
];

export function AdminUserManagement() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [selectedRole, setSelectedRole] = useState<'all' | 'customer' | 'organizer' | 'admin'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'suspended' | 'banned'>('all');

  const filteredUsers = users.filter(
    (u) => (selectedRole === 'all' || u.role === selectedRole) && (selectedStatus === 'all' || u.status === selectedStatus)
  );

  const handleSuspend = (id: string) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, status: 'suspended' } : u)));
  };

  const handleBan = (id: string) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, status: 'banned' } : u)));
  };

  const handleActivate = (id: string) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, status: 'active' } : u)));
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h2 style={{ marginBottom: 20 }}>User Management</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div>
          <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 8 }}>Filter by Role</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as any)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 6, border: '1px solid #334155', background: '#1e293b', color: '#e2e8f0' }}
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="organizer">Organizers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div>
          <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 8 }}>Filter by Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 6, border: '1px solid #334155', background: '#1e293b', color: '#e2e8f0' }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #334155' }}>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Name</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Email</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Role</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Status</th>
              <th style={{ padding: 12, textAlign: 'left', color: '#94a3b8', fontWeight: 600 }}>Registered</th>
              <th style={{ padding: 12, textAlign: 'center', color: '#94a3b8', fontWeight: 600 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #334155' }}>
                <td style={{ padding: 12, color: '#e2e8f0' }}>{user.name}</td>
                <td style={{ padding: 12, color: '#cbd5e1', fontSize: 13 }}>{user.email}</td>
                <td style={{ padding: 12 }}>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: 4,
                      background: user.role === 'admin' ? 'rgba(168,85,247,0.15)' : user.role === 'organizer' ? 'rgba(59,130,246,0.15)' : 'rgba(107,114,128,0.15)',
                      color: user.role === 'admin' ? '#a855f7' : user.role === 'organizer' ? '#3b82f6' : '#9ca3af',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {user.role}
                  </span>
                </td>
                <td style={{ padding: 12 }}>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: 4,
                      background:
                        user.status === 'active'
                          ? 'rgba(16,185,129,0.15)'
                          : user.status === 'suspended'
                            ? 'rgba(249,115,22,0.15)'
                            : 'rgba(239,68,68,0.15)',
                      color: user.status === 'active' ? '#10b981' : user.status === 'suspended' ? '#f97316' : '#ef4444',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {user.status}
                  </span>
                </td>
                <td style={{ padding: 12, color: '#cbd5e1', fontSize: 13 }}>{user.registeredAt}</td>
                <td style={{ padding: 12, textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                    {user.status === 'active' && (
                      <>
                        <button
                          onClick={() => handleSuspend(user.id)}
                          style={{ padding: '0.5rem', border: 'none', background: 'transparent', color: '#f97316', cursor: 'pointer' }}
                          title="Suspend"
                        >
                          <Ban size={16} />
                        </button>
                      </>
                    )}
                    {user.status === 'suspended' && (
                      <button
                        onClick={() => handleActivate(user.id)}
                        style={{ padding: '0.5rem', border: 'none', background: 'transparent', color: '#10b981', cursor: 'pointer' }}
                        title="Activate"
                      >
                        <Shield size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => handleBan(user.id)}
                      style={{ padding: '0.5rem', border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}
                      title="Ban"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
