import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');
import http from 'http';
import https from 'https';
import axios from 'axios';

// Force Axios globally to use IPv4 only and enable keepAlive connection pooling
axios.defaults.httpAgent = new http.Agent({ family: 4, keepAlive: true });
axios.defaults.httpsAgent = new https.Agent({ family: 4, keepAlive: true });
import 'dotenv/config';
import { createServer } from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDB } from './models/index.js';
import Setting from './models/setting.model.js';
import campaignScheduler from './utils/campaign-scheduler.js';
import automatedResponseWorker from './utils/automated-response-worker.js';
import { fixSettingsData } from './utils/fix-settings-data.js';
import { fixPlatformData } from './utils/fix-platform-data.js';
import { setContactImportSocketIo } from './queues/contact-import-queue.js';
import './utils/system-settings.js';
import { getSequenceQueue } from './queues/sequence-queue.js';
import statusCronService from './cronjob/status.cronService.js';
import trialPeriodCronService from './cronjob/trialPeriod.cronService.js';
import snoozeCronService from './cronjob/snooze.cronService.js';
// import twitterPollCronService from './cronjob/twitter-poll.cronService.js'; // DISABLED: Twitter not working
import EmailTemplateService from './services/email-template.service.js';

async function loadStripeKeysFromSettings() {
  try {
    const setting = await Setting.findOne().select('stripe_secret_key stripe_publishable_key stripe_webhook_secret').lean();
    if (setting?.stripe_secret_key) {
      process.env.STRIPE_SECRET_KEY = setting.stripe_secret_key;
    }
    if (setting?.stripe_publishable_key) {
      process.env.STRIPE_PUBLISHABLE_KEY = setting.stripe_publishable_key;
    }
    if (setting?.stripe_webhook_secret) {
      process.env.STRIPE_WEBHOOK_SECRET = setting.stripe_webhook_secret;
    }
  } catch (err) {
    console.warn('Could not load Stripe keys from settings:', err.message);
  }
}

async function loadRazorpayKeysFromSettings() {
  try {
    const setting = await Setting.findOne().select('razorpay_key_id razorpay_key_secret razorpay_webhook_secret').lean();
    if (setting?.razorpay_key_id) {
      process.env.RAZORPAY_KEY_ID = setting.razorpay_key_id;
    }
    if (setting?.razorpay_key_secret) {
      process.env.RAZORPAY_KEY_SECRET = setting.razorpay_key_secret;
    }
    if (setting?.razorpay_webhook_secret) {
      process.env.RAZORPAY_WEBHOOK_SECRET = setting.razorpay_webhook_secret;
    }
  } catch (err) {
    console.warn('Could not load Razorpay keys from settings:', err.message);
  }
}

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      const allowedOrigins = (process.env.ALLOWED_ORIGINS || "https://wazlly.com,https://admin.wazlly.com")
        .split(",")
        .map((value) => value.trim());
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
  path: '/socket.io',
  pingTimeout: 60000,
  pingInterval: 25000,
});

app.set('io', io);
setContactImportSocketIo(io);

import('./services/whatsapp/unified-whatsapp.service.js').then(module => {
  module.default.setIO(io);
}).catch(err => console.error('Error setting IO in unifiedWhatsAppService:', err));

io.on('connection', (socket) => {
  console.log('WebSocket client connected:', socket.id);
  socket.on('disconnect', () => {
 
  });
});

console.log('[BOOT] Static imports completed');

(async () => {
  try {
    console.log('[BOOT] MongoDB connection: BEGIN');
    await connectDB();
    console.log('[BOOT] MongoDB connection: DONE');
    console.log('[BOOT] Stripe settings: BEGIN');
    await loadStripeKeysFromSettings();
    console.log('[BOOT] Stripe settings: DONE');
    console.log('[BOOT] Razorpay settings: BEGIN');
    await loadRazorpayKeysFromSettings();
    console.log('[BOOT] Razorpay settings: DONE');
    console.log('[BOOT] Settings migration: BEGIN');
    await fixSettingsData();
    console.log('[BOOT] Settings migration: DONE');
    console.log('[BOOT] Platform migration: BEGIN');
    await fixPlatformData();
    console.log('[BOOT] Platform migration: DONE');
    console.log('[BOOT] Status cron: BEGIN');
    await statusCronService();
    console.log('[BOOT] Status cron: DONE');
    console.log('[BOOT] Trial period cron: BEGIN');
    await trialPeriodCronService();
    console.log('[BOOT] Trial period cron: DONE');
    console.log('[BOOT] Snooze cron: BEGIN');
    await snoozeCronService(app);
    console.log('[BOOT] Snooze cron: DONE');
    // await twitterPollCronService(app); // DISABLED: Twitter not working
    console.log('[BOOT] Email template initialization: BEGIN');
    await EmailTemplateService.init();
    console.log('[BOOT] Email template initialization: DONE');


    import('./services/whatsapp/unified-whatsapp.service.js').then(module => {
      module.default.initializeAllConnections();
    }).catch(err => console.error('Error importing unifiedWhatsAppService for initialization:', err));

    httpServer.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log('WebSocket (Socket.IO) enabled at path /socket.io');

      campaignScheduler.start();
      console.log('Campaign scheduler started');

      automatedResponseWorker.start();
      console.log('Automated response worker started');

      setInterval(async () => {
        try {
          const { default: appointmentService } = await import('./services/appointment.service.js');
          await appointmentService.processPendingReminders();
        } catch (err) {
          console.error('[ReminderInterval] Error:', err.message);
        }
      }, 60 * 60 * 1000);
      console.log('Appointment reminder service started (1h interval)');

      getSequenceQueue().catch(err => console.error('Error starting sequence queue worker', err));
    });
  } catch (err) {
    console.error('Error starting server:', err);
    process.exit(1);
  }
})();
