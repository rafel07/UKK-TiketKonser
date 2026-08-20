import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout as AdminLayout } from './components/Layout/Layout';
import { CustomerLayout } from './components/CustomerLayout/CustomerLayout';
import { Dashboard as AdminDashboard } from './pages/Dashboard/Dashboard';
import { Home } from './pages/Home/Home';
import { EventDetail } from './pages/EventDetail/EventDetail';
import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { OrderHistory } from './pages/Orders/OrderHistory';
import { Regions } from './pages/Regions/Regions';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Routes */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="daerah" element={<Regions />} />
          <Route path="atraksi" element={<Regions />} />
        </Route>
        
        {/* Auth Routes (No layout) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer order history */}
        <Route path="/orders" element={<OrderHistory />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="events" element={<div className="glass-card"><h2>Events Page</h2></div>} />
          <Route path="categories" element={<div className="glass-card"><h2>Categories Page</h2></div>} />
          <Route path="orders" element={<div className="glass-card"><h2>Orders Page</h2></div>} />
          <Route path="artists" element={<div className="glass-card"><h2>Artists Page</h2></div>} />
          <Route path="settings" element={<div className="glass-card"><h2>Settings Page</h2></div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
