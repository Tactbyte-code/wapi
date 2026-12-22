import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const rUser = await mongoose.connection.collection('users').findOne({ email: 'ritambhowmick123@gmail.com' });
const rWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({ user_id: rUser._id });

const gUser = await mongoose.connection.collection('users').findOne({ email: 'rigve.info@gmail.com' });
const gWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({ user_id: gUser._id });

console.log('=== RITAM WABA ===');
console.log({
  waba_id: rWaba.whatsapp_business_account_id,
  business_id: rWaba.business_id,
  app_id: rWaba.app_id,
  token_length: rWaba.access_token?.length,
  token_start: rWaba.access_token?.substring(0, 15)
});

console.log('=== RIGVE WABA ===');
console.log({
  waba_id: gWaba.whatsapp_business_account_id,
  business_id: gWaba.business_id,
  app_id: gWaba.app_id,
  token_length: gWaba.access_token?.length,
  token_start: gWaba.access_token?.substring(0, 15)
});

// Let's test Rigve phone query with Rigve token:
console.log('\nQuerying Rigve Phone 1296281593558520 with Rigve token:');
try {
  const res = await axios.get(`https://graph.facebook.com/v21.0/1296281593558520?fields=id,display_phone_number,status,code_verification_status,quality_rating`, {
    headers: { Authorization: `Bearer ${gWaba.access_token}` }
  });
  console.log('Rigve Phone response:', res.data);
} catch (e) {
  console.log('Rigve Phone error:', e.response?.data || e.message);
}

// Let's test Rigve WABA query with Rigve token:
console.log('\nQuerying Rigve WABA ' + gWaba.whatsapp_business_account_id + ' with Rigve token:');
try {
  const res = await axios.get(`https://graph.facebook.com/v21.0/${gWaba.whatsapp_business_account_id}?fields=id,name,phone_numbers{id,display_phone_number,verified_name,status}`, {
    headers: { Authorization: `Bearer ${gWaba.access_token}` }
  });
  console.log('Rigve WABA response:', res.data);
} catch (e) {
  console.log('Rigve WABA error:', e.response?.data || e.message);
}

process.exit(0);
