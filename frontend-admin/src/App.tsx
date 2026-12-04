import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout as AdminLayout } from './components/Layout/Layout';
import { CustomerLayout } from './components/CustomerLayout/CustomerLayout';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/Auth/ProtectedRoute';
import { ForbiddenPage } from './components/Auth/ForbiddenPage';
import { NotFoundPage } from './components/Auth/NotFoundPage';

import { LandingPage } from './pages/Home/LandingPage';
import { Home } from './pages/Home/Home';
import { EventDetail } from './pages/EventDetail/EventDetail';
import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { OrderHistory } from './pages/Orders/OrderHistory';
import { OrderDetailPage } from './pages/Orders/OrderDetailPage';
import { EventsPage } from './pages/Events/EventsPage';
import { Checkout } from './pages/Checkout/Checkout';
import { PaymentPage } from './pages/Payment/Payment';
import { TicketsPage } from './pages/Tickets/TicketsPage';
import { TicketDetailPage } from './pages/Tickets/TicketDetailPage';
import { UserProfilePage } from './pages/Profile/UserProfilePage';

import { AdminDashboard } from './pages/Admin/AdminDashboard';
import { AdminArtistsPage } from './pages/Admin/AdminArtistsPage';
import { AdminEventsPage } from './pages/Admin/AdminEventsPage';
import { AdminCategoriesPage } from './pages/Admin/AdminCategoriesPage';
import { AdminTicketsPage } from './pages/Admin/AdminTicketsPage';
import { AdminUserManagement } from './pages/Admin/AdminUserManagement';
import { AdminSystemLogs } from './pages/Admin/AdminSystemLogs';

import './index.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CustomerLayout />}>
            <Route index element={<LandingPage />} />
            <Route path="landingpage" element={<Navigate to="/" replace />} />

            <Route
              path="home"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPERADMIN']}>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="dashboard"
              element={<Navigate to="/home" replace />}
            />
            <Route
              path="events"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPERADMIN']}>
                  <EventsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="events/:id"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPERADMIN']}>
                  <EventDetail />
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
                <ProtectedRoute allowedRoles={['USER']}>
                  <TicketDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPERADMIN']}>
                  <UserProfilePage />
                </ProtectedRoute>
              }
            />
          </Route>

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

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'SUPERADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="artists" element={<AdminArtistsPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="tickets" element={<AdminTicketsPage />} />
            <Route path="orders" element={<AdminTicketsPage />} />
            <Route
              path="users"
              element={
                <ProtectedRoute allowedRoles={['SUPERADMIN']}>
                  <AdminUserManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="logs"
              element={
                <ProtectedRoute allowedRoles={['SUPERADMIN']}>
                  <AdminSystemLogs />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="/forbidden" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
