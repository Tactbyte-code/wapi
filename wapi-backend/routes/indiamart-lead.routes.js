import express from 'express';
import { authenticate } from '../middlewares/auth.js';
import {
  getConfig,
  saveConfig,
  syncNow,
  getLeads,
  handlePushWebhook
} from '../controllers/indiamart-lead.controller.js';

const router = express.Router();

// Public push webhook endpoint (from IndiaMart servers)
router.post('/webhook/:workspace_id', express.json(), handlePushWebhook);
router.get('/webhook/:workspace_id', handlePushWebhook);

// Authenticated dashboard routes
router.use(authenticate);
router.get('/config', getConfig);
router.post('/config', saveConfig);
router.post('/sync-now', syncNow);
router.get('/leads', getLeads);

export default router;
