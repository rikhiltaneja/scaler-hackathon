import { Router } from 'express';
import {
  extractVisit,
  createVisit,
  listVisits,
  getVisit,
  updateVisit,
} from '../controllers/visits.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Every visit route requires a logged-in worker — this is the whole
// point of phase 7: no anonymous access to extraction or visit data.
router.use(requireAuth);

router.post('/extract', extractVisit);
router.post('/', createVisit);
router.get('/', listVisits);
router.get('/:id', getVisit);
router.put('/:id', updateVisit);

export default router;
