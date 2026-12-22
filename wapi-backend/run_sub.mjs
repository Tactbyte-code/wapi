
import mongoose from 'mongoose';
import { FacebookConnection, FacebookPage } from './models/index.js';
import facebookProvider from './services/messaging/providers/facebook.provider.js';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const page = await FacebookPage.findOne({ is_active: true });
if (page) {
  try {
    const res = await facebookProvider.subscribePageToWebhook(page.page_id, page.page_access_token);
    console.log('Successfully subscribed Facebook Page to webhooks:', res);
  } catch(e) {
    console.error('Subscription error:', e.response?.data || e.message);
  }
}
process.exit(0);
