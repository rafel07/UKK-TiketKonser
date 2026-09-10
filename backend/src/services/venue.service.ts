import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';

export interface CreateVenueSectionInput {
  name: string;
  code: string;
  description?: string;
  layout_type: 'SEATING' | 'STANDING';
  total_seats: number;
  color?: string;
  position?: number;
}

export interface CreateSeatInput {
  row_code: string;
  seat_number: string;
}

// ────────────────────────────────────────────────────────────────
// VENUE SECTION MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createVenueSectionService = async (
  eventId: number,
  venueId: number,
  data: CreateVenueSectionInput
) => {
  // Verify event exists and get venue
  const [events] = await pool.execute<any>(
    'SELECT id, venue_id FROM events WHERE id = ? AND venue_id = ?',
    [eventId, venueId]
  );

  if (events.length === 0) {
    throw new AppError('Event atau venue tidak ditemukan', 404);
  }

  // Check unique code
  const [existing] = await pool.execute<any>(
    'SELECT id FROM venue_sections WHERE event_id = ? AND code = ?',
    [eventId, data.code]
  );

  if (existing.length > 0) {
    throw new AppError('Section dengan kode ini sudah ada', 409);
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO venue_sections (venue_id, event_id, name, code, description, layout_type, total_seats, color, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      venueId,
      eventId,
      data.name,
      data.code,
      data.description || null,
      data.layout_type,
      data.total_seats,
      data.color || '#6366f1',
      data.position || 0,
    ]
  );

  // Jika SEATING, generate seats
  if (data.layout_type === 'SEATING') {
    await generateSeatsForSection(result.insertId, eventId, data.total_seats);
  }

  return getVenueSectionService(result.insertId);
};

// Auto-generate seats untuk section
async function generateSeatsForSection(
  sectionId: number,
  eventId: number,
  totalSeats: number
) {
  // Simple generation: A1-A50, B1-B50, dll
  // Assuming 50 seats per row
  const seatsPerRow = 50;
  const numRows = Math.ceil(totalSeats / seatsPerRow);

  let seatCount = 0;
  const inserts: any[] = [];

  for (let row = 0; row < numRows; row++) {
    const rowCode = String.fromCharCode(65 + row); // A, B, C, ...
    const rowSize = Math.min(seatsPerRow, totalSeats - seatCount);

    for (let seat = 1; seat <= rowSize; seat++) {
      const seatCode = `${rowCode}${seat}`;
      inserts.push([
        sectionId,
        eventId,
        rowCode,
        seat.toString(),
        seatCode,
        'AVAILABLE',
      ]);
      seatCount++;
    }
  }

  // Batch insert
  if (inserts.length > 0) {
    const placeholders = inserts.map(() => '(?, ?, ?, ?, ?, ?)').join(',');
    const values = inserts.flat();

    await pool.execute(
      `INSERT INTO venue_seats (section_id, event_id, row_code, seat_number, seat_code, status)
       VALUES ${placeholders}`,
      values
    );
  }
}

// Get section details
export const getVenueSectionService = async (sectionId: number) => {
  const [sections] = await pool.execute<any>(
    `SELECT id, name, code, description, layout_type, total_seats, color, is_active,
            (SELECT COUNT(*) FROM venue_seats WHERE section_id = ? AND status = 'AVAILABLE') as available_seats,
            (SELECT COUNT(*) FROM venue_seats WHERE section_id = ? AND status IN ('SOLD', 'CHECKED_IN')) as sold_seats
     FROM venue_sections
     WHERE id = ?`,
    [sectionId, sectionId, sectionId]
  );

  if (sections.length === 0) {
    throw new AppError('Section tidak ditemukan', 404);
  }

  return sections[0];
};

// Get all sections for event
export const getEventSectionsService = async (eventId: number) => {
  const [sections] = await pool.execute<any>(
    `SELECT id, name, code, layout_type, total_seats, color, 
            (SELECT COUNT(*) FROM venue_seats WHERE section_id = vs.id AND status = 'AVAILABLE') as available_seats,
            (SELECT COUNT(*) FROM venue_seats WHERE section_id = vs.id AND status IN ('SOLD', 'CHECKED_IN')) as sold_seats
     FROM venue_sections vs
     WHERE event_id = ?
     ORDER BY position ASC`,
    [eventId]
  );

  return sections;
};

// ────────────────────────────────────────────────────────────────
// SEAT MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const getAvailableSeatsService = async (
  sectionId: number,
  eventId: number
) => {
  const [seats] = await pool.execute<any>(
    `SELECT id, row_code, seat_number, seat_code, status
     FROM venue_seats
     WHERE section_id = ? AND event_id = ? AND status IN ('AVAILABLE', 'HELD')
     ORDER BY row_code, seat_number`,
    [sectionId, eventId]
  );

  return seats;
};

// Hold seat (untuk temporary reservation saat checkout)
export const holdSeatService = async (
  seatId: number,
  orderId: number,
  holdMinutes: number = 10
) => {
  const heldUntil = new Date(Date.now() + holdMinutes * 60 * 1000);

  const [result] = await pool.execute<any>(
    `UPDATE venue_seats 
     SET status = 'HELD', held_until = ?, held_by_order_id = ?, updated_at = NOW()
     WHERE id = ? AND status = 'AVAILABLE'`,
    [heldUntil, orderId, seatId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Kursi tidak tersedia atau sudah dipesan', 409);
  }

  return result;
};

// Release held seat
export const releaseSeatService = async (seatId: number) => {
  await pool.execute(
    `UPDATE venue_seats 
     SET status = 'AVAILABLE', held_until = NULL, held_by_order_id = NULL, updated_at = NOW()
     WHERE id = ? AND status = 'HELD'`,
    [seatId]
  );
};

// Confirm seat purchase
export const confirmSeatPurchaseService = async (seatId: number, orderId: number) => {
  const [result] = await pool.execute<any>(
    `UPDATE venue_seats 
     SET status = 'SOLD', held_until = NULL, updated_at = NOW()
     WHERE id = ? AND held_by_order_id = ?`,
    [seatId, orderId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Kursi tidak valid atau sudah berubah', 409);
  }

  return result;
};

// Release expired holds
export const releaseExpiredHoldsService = async () => {
  const result = await pool.execute(
    `UPDATE venue_seats 
     SET status = 'AVAILABLE', held_until = NULL, held_by_order_id = NULL, updated_at = NOW()
     WHERE status = 'HELD' AND held_until < NOW()`
  );

  return result;
};

// ────────────────────────────────────────────────────────────────
// SEAT AVAILABILITY CHECK
// ────────────────────────────────────────────────────────────────

export const getAvailableSeatCountService = async (
  sectionId: number,
  eventId: number
) => {
  const [result] = await pool.execute<any>(
    `SELECT COUNT(*) as available 
     FROM venue_seats 
     WHERE section_id = ? AND event_id = ? AND status = 'AVAILABLE'`,
    [sectionId, eventId]
  );

  return result[0].available || 0;
};

export const getSeatByCodeService = async (seatCode: string, eventId: number) => {
  const [seats] = await pool.execute<any>(
    `SELECT id, seat_code, status, row_code, seat_number, section_id, held_until
     FROM venue_seats
     WHERE seat_code = ? AND event_id = ?`,
    [seatCode, eventId]
  );

  if (seats.length === 0) {
    throw new AppError('Kursi tidak ditemukan', 404);
  }

  return seats[0];
};

// Validate seat is actually available for purchase
export const validateSeatAvailabilityService = async (
  seatId: number,
  eventId: number
) => {
  const [seats] = await pool.execute<any>(
    `SELECT status FROM venue_seats WHERE id = ? AND event_id = ?`,
    [seatId, eventId]
  );

  if (seats.length === 0) {
    throw new AppError('Kursi tidak ditemukan', 404);
  }

  if (seats[0].status !== 'AVAILABLE') {
    throw new AppError('Kursi tidak tersedia', 409);
  }

  return true;
};
