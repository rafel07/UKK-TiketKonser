import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';

export interface CreateAccessZoneInput {
  name: string;
  code: string;
  description?: string;
  color?: string;
  position?: number;
}

// ────────────────────────────────────────────────────────────────
// ACCESS ZONE MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createAccessZoneService = async (
  eventId: number,
  data: CreateAccessZoneInput
) => {
  // Check unique code
  const [existing] = await pool.execute<any>(
    'SELECT id FROM access_zones WHERE event_id = ? AND code = ?',
    [eventId, data.code]
  );

  if (existing.length > 0) {
    throw new AppError('Zone dengan kode ini sudah ada', 409);
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO access_zones (event_id, name, code, description, color, position)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      eventId,
      data.name,
      data.code,
      data.description || null,
      data.color || '#10b981',
      data.position || 0,
    ]
  );

  return getAccessZoneService(result.insertId);
};

export const getAccessZoneService = async (zoneId: number) => {
  const [zones] = await pool.execute<any>(
    `SELECT id, name, code, description, color, position, is_active
     FROM access_zones
     WHERE id = ?`,
    [zoneId]
  );

  if (zones.length === 0) {
    throw new AppError('Zone tidak ditemukan', 404);
  }

  return zones[0];
};

export const getEventAccessZonesService = async (eventId: number) => {
  const [zones] = await pool.execute<any>(
    `SELECT id, name, code, color, position
     FROM access_zones
     WHERE event_id = ?
     ORDER BY position ASC`,
    [eventId]
  );

  return zones;
};

// ────────────────────────────────────────────────────────────────
// GATE MANAGEMENT
// ────────────────────────────────────────────────────────────────

export interface CreateGateInput {
  name: string;
  code: string;
  description?: string;
}

export const createGateService = async (eventId: number, data: CreateGateInput) => {
  // Check unique code
  const [existing] = await pool.execute<any>(
    'SELECT id FROM venue_gates WHERE event_id = ? AND code = ?',
    [eventId, data.code]
  );

  if (existing.length > 0) {
    throw new AppError('Gate dengan kode ini sudah ada', 409);
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO venue_gates (event_id, name, code, description)
     VALUES (?, ?, ?, ?)`,
    [eventId, data.name, data.code, data.description || null]
  );

  return getGateService(result.insertId);
};

export const getGateService = async (gateId: number) => {
  const [gates] = await pool.execute<any>(
    `SELECT id, name, code, description, is_active FROM venue_gates WHERE id = ?`,
    [gateId]
  );

  if (gates.length === 0) {
    throw new AppError('Gate tidak ditemukan', 404);
  }

  return gates[0];
};

export const getEventGatesService = async (eventId: number) => {
  const [gates] = await pool.execute<any>(
    `SELECT id, name, code, description, is_active FROM venue_gates 
     WHERE event_id = ? AND is_active = TRUE
     ORDER BY id ASC`,
    [eventId]
  );

  return gates;
};

// ────────────────────────────────────────────────────────────────
// GATE ACCESS ZONE MAPPING
// ────────────────────────────────────────────────────────────────

export const addGateAccessZoneService = async (
  gateId: number,
  zoneId: number,
  position: number = 0
) => {
  // Verify gate dan zone exist
  const [gateCheck] = await pool.execute<any>(
    'SELECT id FROM venue_gates WHERE id = ?',
    [gateId]
  );

  const [zoneCheck] = await pool.execute<any>(
    'SELECT id FROM access_zones WHERE id = ?',
    [zoneId]
  );

  if (gateCheck.length === 0 || zoneCheck.length === 0) {
    throw new AppError('Gate atau zone tidak ditemukan', 404);
  }

  // Check if already mapped
  const [existing] = await pool.execute<any>(
    'SELECT id FROM gate_access_zone_mapping WHERE gate_id = ? AND zone_id = ?',
    [gateId, zoneId]
  );

  if (existing.length > 0) {
    throw new AppError('Gate dan zone sudah dipetakan', 409);
  }

  await pool.execute(
    `INSERT INTO gate_access_zone_mapping (gate_id, zone_id, position)
     VALUES (?, ?, ?)`,
    [gateId, zoneId, position]
  );

  return { success: true };
};

// Get allowed zones untuk gate
export const getGateAccessZonesService = async (gateId: number) => {
  const [mappings] = await pool.execute<any>(
    `SELECT z.id, z.name, z.code, z.color
     FROM gate_access_zone_mapping gaz
     JOIN access_zones z ON gaz.zone_id = z.id
     WHERE gaz.gate_id = ?
     ORDER BY gaz.position ASC`,
    [gateId]
  );

  return mappings;
};

// Validate ticket can enter gate
export const validateGateAccessService = async (
  ticketId: number,
  gateId: number
) => {
  // Get ticket access zone
  const [tickets] = await pool.execute<any>(
    `SELECT access_zone_id, section_id FROM tickets WHERE id = ?`,
    [ticketId]
  );

  if (tickets.length === 0) {
    throw new AppError('Tiket tidak ditemukan', 404);
  }

  const ticket = tickets[0];
  const zoneId = ticket.access_zone_id;

  if (!zoneId) {
    // Seating ticket, allow all gates
    return true;
  }

  // Check if zone is allowed for this gate
  const [allowed] = await pool.execute<any>(
    `SELECT id FROM gate_access_zone_mapping 
     WHERE gate_id = ? AND zone_id = ?`,
    [gateId, zoneId]
  );

  if (allowed.length === 0) {
    throw new AppError('Zona tiket tidak sesuai dengan gate ini', 403);
  }

  return true;
};
