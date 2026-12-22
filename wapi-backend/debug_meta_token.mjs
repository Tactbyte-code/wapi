import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const setting = await mongoose.connection.collection('settings').findOne({});
const appId = setting.app_id;
const appSecret = setting.app_secret;
const appToken = `${appId}|${appSecret}`;

const gWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({
  whatsapp_business_account_id: '3934107386754870'
});

console.log('App ID:', appId);
console.log('Debugging Rigve token...');

try {
  const res = await axios.get(`https://graph.facebook.com/debug_token?input_token=${gWaba.access_token}&access_token=${appToken}`);
  console.log('Token debug info:', JSON.stringify(res.data, null, 2));
} catch (e) {
  console.log('Error debugging token:', e.response?.data || e.message);
}

// Also debug Ritam's token for comparison
const rWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({
  whatsapp_business_account_id: '25471998489145722'
});
console.log('\nDebugging Ritam token...');
try {
  const res2 = await axios.get(`https://graph.facebook.com/debug_token?input_token=${rWaba.access_token}&access_token=${appToken}`);
  console.log('Ritam token debug info:', JSON.stringify(res2.data, null, 2));
} catch (e) {
  console.log('Error debugging Ritam token:', e.response?.data || e.message);
}

process.exit(0);
