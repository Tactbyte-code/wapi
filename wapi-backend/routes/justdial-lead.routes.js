import express from 'express';
import { authenticate } from '../middlewares/auth.js';
import {
  getConfig,
  saveConfig,
  getLeads,
  handleWebhook
} from '../controllers/justdial-lead.controller.js';

const router = express.Router();

router.post('/webhook/:token', express.json(), handleWebhook);
router.get('/webhook/:token', handleWebhook);

router.use(authenticate);
router.get('/config', getConfig);
router.post('/config', saveConfig);
router.get('/leads', getLeads);

export default router;
