import { Router } from 'express';
import {
  extractVisit,
  createVisit,
  listVisits,
  getVisit,
  updateVisit,
} from '../controllers/visits.controller.js';

const router = Router();

router.post('/extract', extractVisit);
router.post('/', createVisit);
router.get('/', listVisits);
router.get('/:id', getVisit);
router.put('/:id', updateVisit);

export default router;
