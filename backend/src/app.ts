import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import { errorMiddleware } from './middlewares/error.middleware';

// Routes
import authRoutes from './routes/auth.routes';
import artistRoutes from './routes/artist.routes';
import eventRoutes from './routes/event.routes';
import categoryRoutes from './routes/category.routes';
import orderRoutes from './routes/order.routes';
import paymentRoutes from './routes/payment.routes';
import organizerRoutes from './routes/organizer.routes';
import adminRoutes from './routes/admin.routes';
import dashboardRoutes from './routes/dashboard.routes';
import venueRoutes from './routes/venue.routes';
import ticketRoutes from './routes/ticket.routes';
import checkinRoutes from './routes/checkin.routes';
import concertRoutes from './routes/concert.routes';


const app = express();

// ─── Middleware Global ───────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    // izinkan requests tanpa origin (seperti mobile app native, curl, postman)
    if (!origin) return callback(null, true);
    // izinkan frontend web, mobile web, dan device lokal
    if (
      origin.includes('localhost') ||
      origin.includes('127.0.0.1') ||
      origin.includes('10.0.2.2') ||
      origin.includes('192.168.') ||
      origin === env.CORS_ORIGIN ||
      env.NODE_ENV === 'development'
    ) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files untuk upload bukti pembayaran
app.use('/uploads', express.static(path.join(process.cwd(), env.UPLOAD_DIR)));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/artists', artistRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/concerts', concertRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/organizers', organizerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/checkins', checkinRoutes);
app.use('/api/dashboard', dashboardRoutes);


// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
  });
});

// ─── Centralized Error Handler ────────────────────────────────────────────────
app.use(errorMiddleware);

export default app;
