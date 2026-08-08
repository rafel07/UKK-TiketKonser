import { Outlet } from 'react-router-dom';
import { Sidebar } from '../Sidebar/Sidebar';
import { Bell, Search } from 'lucide-react';
import './Layout.css';

export function Layout() {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-wrapper">
        <header className="topbar glass">
          <div className="search-bar">
            <Search size={20} className="text-muted" />
            <input type="text" placeholder="Search anything..." />
          </div>
          
          <div className="topbar-actions">
            <button className="icon-btn">
              <Bell size={20} />
              <span className="badge-dot"></span>
            </button>
            <div className="user-profile">
              <div className="avatar">A</div>
              <div className="user-info">
                <span className="user-name">Admin</span>
                <span className="user-role">Super Admin</span>
              </div>
            </div>
          </div>
        </header>
        
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
