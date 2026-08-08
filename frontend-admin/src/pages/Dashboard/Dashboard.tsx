import { useState, useEffect } from 'react';
import { Users, Ticket, DollarSign, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import './Dashboard.css';

export function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 1245,
    totalOrders: 856,
    revenue: 45200000,
    activeEvents: 12
  });

  return (
    <div className="dashboard">
      <div className="dashboard-header mb-4">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="text-muted">Welcome back, Admin. Here's what's happening today.</p>
        </div>
        <button className="btn btn-primary">
          <Calendar size={18} />
          Generate Report
        </button>
      </div>

      <div className="stats-grid mb-4">
        <div className="stat-card glass-card">
          <div className="stat-icon users">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Total Users</p>
            <h3 className="stat-value">{stats.totalUsers.toLocaleString()}</h3>
          </div>
          <div className="stat-trend positive">
            <ArrowUpRight size={16} />
            <span>12%</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon orders">
            <Ticket size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Total Orders</p>
            <h3 className="stat-value">{stats.totalOrders.toLocaleString()}</h3>
          </div>
          <div className="stat-trend positive">
            <ArrowUpRight size={16} />
            <span>8.5%</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon revenue">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Total Revenue</p>
            <h3 className="stat-value">Rp {stats.revenue.toLocaleString()}</h3>
          </div>
          <div className="stat-trend negative">
            <ArrowDownRight size={16} />
            <span>3.2%</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon events">
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Active Events</p>
            <h3 className="stat-value">{stats.activeEvents}</h3>
          </div>
        </div>
      </div>

      <div className="dashboard-content grid">
        <div className="recent-orders glass-card">
          <div className="flex justify-between items-center mb-4">
            <h2>Recent Orders</h2>
            <button className="btn btn-secondary">View All</button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Status</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((item) => (
                  <tr key={item}>
                    <td>#ORD-2026-{item}0{item}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="avatar" style={{width: 32, height: 32, fontSize: '0.8rem'}}>C</div>
                        Customer Name {item}
                      </div>
                    </td>
                    <td>Coldplay World Tour 2026</td>
                    <td><span className={`badge badge-${item % 2 === 0 ? 'success' : 'warning'}`}>{item % 2 === 0 ? 'Verified' : 'Pending'}</span></td>
                    <td>Rp 2.500.000</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="popular-events glass-card">
          <div className="flex justify-between items-center mb-4">
            <h2>Trending Events</h2>
          </div>
          <div className="trending-list">
            {[1, 2, 3].map((item) => (
              <div key={item} className="trending-item">
                <div className="trending-img"></div>
                <div className="trending-info">
                  <h4>Coldplay World Tour {item}</h4>
                  <p className="text-muted">Tickets Sold: 12,000</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
