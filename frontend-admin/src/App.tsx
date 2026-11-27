import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout as AdminLayout } from './components/Layout/Layout';
import { CustomerLayout } from './components/CustomerLayout/CustomerLayout';
import { StaffLayout } from './components/StaffLayout/StaffLayout';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/Auth/ProtectedRoute';
import { ForbiddenPage } from './components/Auth/ForbiddenPage';
import { NotFoundPage } from './components/Auth/NotFoundPage';

// Pages
import { Home } from './pages/Home/Home';
import { EventDetail } from './pages/EventDetail/EventDetail';
import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { UserDashboard } from './pages/Dashboard/UserDashboard';
import { OrderHistory } from './pages/Orders/OrderHistory';
import { OrderDetailPage } from './pages/Orders/OrderDetailPage';
import { Regions } from './pages/Regions/Regions';
import { EventsPage } from './pages/Events/EventsPage';
import { TicketSelection } from './pages/TicketSelection/TicketSelection';
import { Checkout } from './pages/Checkout/Checkout';
import { PaymentPage } from './pages/Payment/Payment';
import { TicketsPage } from './pages/Tickets/TicketsPage';
import { TicketDetailPage } from './pages/Tickets/TicketDetailPage';
import { FavoritesPage } from './pages/Favorites/FavoritesPage';
import { NotificationsPage } from './pages/Notifications/NotificationsPage';
import { UserProfilePage } from './pages/Profile/UserProfilePage';

// Staff Pages
import { StaffDashboard } from './pages/Staff/StaffDashboard';
import { StaffCheckinPage } from './pages/Staff/StaffCheckinPage';
import { StaffHistoryPage } from './pages/Staff/StaffHistoryPage';
import { StaffEventList } from './pages/Staff/StaffEventList';
import { StaffProfilePage } from './pages/Staff/StaffProfilePage';

// Admin Pages
import { AdminDashboard } from './pages/Admin/AdminDashboard';
import { AdminEventApproval } from './pages/Admin/AdminEventApproval';
import { AdminUserManagement } from './pages/Admin/AdminUserManagement';
import { AdminStaffManagement } from './pages/Admin/AdminStaffManagement';
import { CreateEventPage } from './pages/Organizer/CreateEventPage';
import { OrganizerEventList } from './pages/Organizer/OrganizerEventList';
import { OrganizerEventEdit } from './pages/Organizer/OrganizerEventEdit';
import { OrganizerEventView } from './pages/Organizer/OrganizerEventView';

import './index.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ═══════════════════════════════════════════════════ */}
          {/* CUSTOMER & PUBLIC ROUTES                            */}
          {/* ═══════════════════════════════════════════════════ */}
          <Route path="/" element={<CustomerLayout />}>
            {/* Redirect root / to /landingpage */}
            <Route index element={<Navigate to="/landingpage" replace />} />
            <Route path="landingpage" element={<Home />} />
            <Route path="landing" element={<Navigate to="/landingpage" replace />} />
            <Route path="beranda" element={<Navigate to="/landingpage" replace />} />
            <Route path="home" element={<Navigate to="/landingpage" replace />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="events/:id" element={<EventDetail />} />
            <Route path="categories" element={<Regions />} />
            <Route path="daerah" element={<Regions />} />
            <Route path="atraksi" element={<Regions />} />
            <Route path="search" element={<EventsPage />} />

            {/* USER Protected Routes (Auth Gate enforced on Checkout/Dashboard/Tickets/Orders) */}
            <Route
              path="dashboard"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="events/:id/tickets"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <TicketSelection />
                </ProtectedRoute>
              }
            />
            <Route
              path="checkout"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="payment/:orderId"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <PaymentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="payment/success/:orderId"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <PaymentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="orders"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <OrderHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="orders/:orderId"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <OrderDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="tickets"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <TicketsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="tickets/:ticketId"
              element={
                <ProtectedRoute allowedRoles={['USER']} checkTicketOwner={true}>
                  <TicketDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="favorites"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="notifications"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <UserProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="refunds"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <OrderHistory />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* ═══════════════════════════════════════════════════ */}
          {/* AUTH ROUTES (Public Only - Requirement #21)         */}
          {/* ═══════════════════════════════════════════════════ */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <Register />
              </PublicOnlyRoute>
            }
          />

          {/* ═══════════════════════════════════════════════════ */}
          {/* STAFF / PETUGAS ROUTES (Requirement #7 - #11, #19)  */}
          {/* ═══════════════════════════════════════════════════ */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['PETUGAS']}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StaffDashboard />} />
            <Route path="events" element={<StaffEventList />} />
            <Route path="events/:eventId" element={<StaffEventList />} />
            <Route
              path="events/:eventId/checkin"
              element={
                <ProtectedRoute allowedRoles={['PETUGAS']} checkStaffAssignment={true}>
                  <StaffCheckinPage />
                </ProtectedRoute>
              }
            />
            <Route path="checkin" element={<StaffCheckinPage />} />
            <Route path="checkin/history" element={<StaffHistoryPage />} />
            <Route path="profile" element={<StaffProfilePage />} />
          </Route>

          {/* ═══════════════════════════════════════════════════ */}
          {/* ADMIN ROUTES (Requirement #12 - #15, #18)           */}
          {/* ═══════════════════════════════════════════════════ */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="events" element={<OrganizerEventList />} />
            <Route path="events/create" element={<CreateEventPage />} />
            <Route path="events/approval" element={<AdminEventApproval />} />
            <Route path="events/:eventId" element={<OrganizerEventView />} />
            <Route path="events/:eventId/edit" element={<OrganizerEventEdit />} />
            <Route path="events/:eventId/tickets" element={<TicketSelection />} />
            <Route path="events/:eventId/staff" element={<AdminStaffManagement />} />
            <Route path="venue" element={<Regions />} />
            <Route path="tickets" element={<TicketsPage />} />
            <Route path="orders" element={<OrderHistory />} />
            <Route path="users" element={<AdminUserManagement />} />
            <Route path="staff" element={<AdminStaffManagement />} />
            <Route path="checkins" element={<StaffHistoryPage />} />
            <Route path="gates" element={<div className="glass-card" style={{ padding: 24 }}><h2>Gates Management</h2></div>} />
            <Route path="categories" element={<Regions />} />
            <Route path="artists" element={<div className="glass-card" style={{ padding: 24 }}><h2>Artists & Lineup</h2></div>} />
            <Route path="reports" element={<div className="glass-card" style={{ padding: 24 }}><h2>Financial & Sales Reports</h2></div>} />
            <Route path="audit-logs" element={<div className="glass-card" style={{ padding: 24 }}><h2>Security Audit Logs</h2></div>} />
            <Route path="settings" element={<div className="glass-card" style={{ padding: 24 }}><h2>Platform Settings</h2></div>} />
          </Route>

          {/* ═══════════════════════════════════════════════════ */}
          {/* ERROR & FALLBACK ROUTES                             */}
          {/* ═══════════════════════════════════════════════════ */}
          <Route path="/forbidden" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
