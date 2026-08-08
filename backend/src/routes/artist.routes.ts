import { Router } from 'express';
import {
  getAllArtists,
  getArtistById,
  createArtist,
  updateArtist,
  deleteArtist,
} from '../controllers/artist.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createArtistSchema, updateArtistSchema } from '../schemas/artist.schema';

const router = Router();

// GET /api/artists — Public
router.get('/', getAllArtists);

// GET /api/artists/:id — Public
router.get('/:id', getArtistById);

// POST /api/artists — Admin only
router.post('/', authenticate, authorize('ADMIN'), validate(createArtistSchema), createArtist);

// PUT /api/artists/:id — Admin only
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateArtistSchema), updateArtist);

// DELETE /api/artists/:id — Admin only
router.delete('/:id', authenticate, authorize('ADMIN'), deleteArtist);

export default router;
