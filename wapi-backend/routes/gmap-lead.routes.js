import express from 'express';
import { authenticate } from '../middlewares/auth.js';
import {
  startExtraction,
  listJobs,
  getJob,
  stopJob,
  deleteJob,
  exportCsv,
  exportXlsx,
  importToContacts,
} from '../controllers/gmap-lead.controller.js';

const router = express.Router();

router.use(authenticate);

router.post('/start', startExtraction);
router.get('/jobs', listJobs);
router.get('/jobs/:id', getJob);
router.post('/stop/:id', stopJob);
router.delete('/jobs/:id', deleteJob);
router.get('/jobs/:id/export-csv', exportCsv);
router.get('/jobs/:id/export-xlsx', exportXlsx);
router.post('/jobs/:id/import-contacts', importToContacts);

export default router;
