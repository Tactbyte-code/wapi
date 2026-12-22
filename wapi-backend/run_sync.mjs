
import mongoose from 'mongoose';
import { FacebookConnection, FacebookPage } from './models/index.js';
import { fetchAllFacebookPages } from './controllers/facebook.controller.js';
import facebookProvider from './services/messaging/providers/facebook.provider.js';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const connection = await FacebookConnection.findOne({ is_active: true }).sort({ updated_at: -1 });
if (!connection) {
  console.log('No connection found');
  process.exit(1);
}

console.log('Using connection:', connection.name, connection.fb_user_id);
const pages = await fetchAllFacebookPages(connection.long_lived_access_token, connection.fb_user_id, connection.user_id);
console.log('Fetched pages count:', pages.length);
console.log('Fetched pages:', JSON.stringify(pages, null, 2));

const validPages = pages.filter(p => !!p.access_token);

for (const page of validPages) {
  const savedPage = await FacebookPage.findOneAndUpdate(
    { page_id: page.id, connection_id: connection._id },
    {
      user_id: connection.user_id,
      workspace_id: connection.workspace_id,
      connection_id: connection._id,
      name: page.name,
      category: page.category || 'General',
      is_active: true,
      page_access_token: page.access_token,
      page_profile_picture_url: page.picture?.data?.url || null,
      is_instagram_connected: !!page.instagram_business_account?.id,
      instagram_username: page.instagram_business_account?.username || null,
      instagram_account_id: page.instagram_business_account?.id || null,
      is_whatsapp_connected: page.is_whatsapp_connected || false
    },
    { upsert: true, new: true }
  );
  console.log('Upserted FacebookPage in DB:', savedPage._id.toString(), savedPage.name);

  try {
    await facebookProvider.subscribePageToWebhook(page.id, page.access_token);
    console.log('Successfully subscribed page ' + page.name + ' (' + page.id + ') to webhooks');
  } catch (err) {
    console.warn('Could not subscribe page to webhook:', err.message);
  }
}

connection.pages = validPages.map(p => ({
  page_id: p.id,
  page_name: p.name,
  page_access_token: p.access_token,
  is_active: true
}));
if (!connection.default_page_id && validPages.length > 0) {
  connection.default_page_id = validPages[0].id;
}
await connection.save();

console.log('FacebookConnection updated with pages count:', connection.pages.length);
const dbPages = await FacebookPage.find({ connection_id: connection._id });
console.log('Total FacebookPages in DB for this connection:', dbPages.length);

process.exit(0);
