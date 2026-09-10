import { Request, Response, NextFunction } from 'express';
import {
  createGateService,
  getEventGatesService,
  addGateAccessZoneService,
  getGateAccessZonesService,
  createAccessZoneService,
  getEventAccessZonesService,
} from '../services/gate.service';
import { sendSuccess, sendCreated } from '../utils/response';

// ────────────────────────────────────────────────────────────────
// ACCESS ZONES
// ────────────────────────────────────────────────────────────────

export const createAccessZone = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const zone = await createAccessZoneService(parseInt(eventId), req.body);
    sendCreated(res, 'Access zone berhasil dibuat', zone);
  } catch (error) {
    next(error);
  }
};

export const getEventAccessZones = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const zones = await getEventAccessZonesService(parseInt(eventId));
    sendSuccess(res, 'Daftar access zone berhasil diambil', zones);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// GATES
// ────────────────────────────────────────────────────────────────

export const createGate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const gate = await createGateService(parseInt(eventId), req.body);
    sendCreated(res, 'Gate berhasil dibuat', gate);
  } catch (error) {
    next(error);
  }
};

export const getEventGates = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const gates = await getEventGatesService(parseInt(eventId));
    sendSuccess(res, 'Daftar gate berhasil diambil', gates);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// GATE ACCESS ZONE MAPPING
// ────────────────────────────────────────────────────────────────

export const addGateAccessZone = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { gateId } = req.params;
    const { zoneId, position } = req.body;

    await addGateAccessZoneService(parseInt(gateId), zoneId, position || 0);
    sendSuccess(res, 'Access zone berhasil dipetakan ke gate');
  } catch (error) {
    next(error);
  }
};

export const getGateAccessZones = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { gateId } = req.params;
    const zones = await getGateAccessZonesService(parseInt(gateId));
    sendSuccess(res, 'Daftar access zone untuk gate berhasil diambil', zones);
  } catch (error) {
    next(error);
  }
};
