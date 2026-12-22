
import axios from 'axios';
import mongoose from 'mongoose';
import FacebookConnection from '/var/www/wapi-backend/models/facebook-connection.model.js';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const fbConn = await FacebookConnection.findOne().sort({ updated_at: -1 });

const token = fbConn.long_lived_access_token;

// Check businesses
try {
  const bRes = await axios.get('https://graph.facebook.com/v22.0/me/businesses', { params: { access_token: token } });
  console.log('me/businesses:', bRes.data);
} catch(e) { console.log('businesses err:', e.response?.data || e.message); }

// Check debug_token
try {
  const dRes = await axios.get('https://graph.facebook.com/debug_token', {
    params: { input_token: token, access_token: '713217531873097|f5765684665cf8993acd723055cc743b' }
  });
  console.log('debug_token App ID:', dRes.data.data?.app_id);
  console.log('debug_token scopes:', dRes.data.data?.scopes);
  console.log('granular_scopes:', JSON.stringify(dRes.data.data?.granular_scopes, null, 2));
} catch(e) { console.log('debug_token err:', e.response?.data || e.message); }

process.exit(0);
