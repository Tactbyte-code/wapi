import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const gUser = await mongoose.connection.collection('users').findOne({ email: 'rigve.info@gmail.com' });
const gWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({ user_id: gUser._id });

const token = gWaba.access_token;

// Check /me
try {
  const me = await axios.get('https://graph.facebook.com/v21.0/me', { headers: { Authorization: `Bearer ${token}` } });
  console.log('/me:', me.data);
} catch (e) {
  console.log('/me error:', e.response?.data);
}

// Check /me/businesses
try {
  const b = await axios.get('https://graph.facebook.com/v21.0/me/businesses', { headers: { Authorization: `Bearer ${token}` } });
  console.log('/me/businesses:', b.data);
} catch (e) {
  console.log('/me/businesses error:', e.response?.data);
}

// Check WABAs for business 101994911702487 (Profiterasoft business)
try {
  const wabas = await axios.get(`https://graph.facebook.com/v21.0/101994911702487/client_whatsapp_business_accounts`, { headers: { Authorization: `Bearer ${token}` } });
  console.log('client_whatsapp_business_accounts:', wabas.data);
} catch (e) {
  console.log('client_whatsapp_business_accounts error:', e.response?.data);
}

// Check owned wabas
try {
  const wabas2 = await axios.get(`https://graph.facebook.com/v21.0/101994911702487/owned_whatsapp_business_accounts`, { headers: { Authorization: `Bearer ${token}` } });
  console.log('owned_whatsapp_business_accounts:', wabas2.data);
} catch (e) {
  console.log('owned_whatsapp_business_accounts error:', e.response?.data);
}

process.exit(0);
