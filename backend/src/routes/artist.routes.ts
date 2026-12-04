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

router.get('/', getAllArtists);
router.get('/:id', getArtistById);
router.post('/', authenticate, authorize('ADMIN', 'SUPERADMIN'), validate(createArtistSchema), createArtist);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPERADMIN'), validate(updateArtistSchema), updateArtist);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPERADMIN'), deleteArtist);

export default router;
