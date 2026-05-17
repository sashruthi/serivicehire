import { Router } from 'express';
import {
  createLeadHandler,
  deleteLeadHandler,
  getLeadHandler,
  listLeadsHandler,
  statsHandler,
  updateLeadHandler,
} from '../controllers/lead.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/stats', statsHandler);
router.get('/', listLeadsHandler);
router.get('/:id', getLeadHandler);
router.post('/', createLeadHandler);
router.put('/:id', updateLeadHandler);
router.delete('/:id', deleteLeadHandler);

export default router;
