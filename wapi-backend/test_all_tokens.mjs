import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const wabas = await mongoose.connection.collection('whatsapp_wabas').find({}).toArray();

console.log('Testing ' + wabas.length + ' tokens against phone ID 1296281593558520...');

for (const w of wabas) {
  if (!w.access_token) continue;
  try {
    const res = await axios.get(`https://graph.facebook.com/v21.0/1296281593558520?fields=id,display_phone_number,status`, {
      headers: { Authorization: `Bearer ${w.access_token}` }
    });
    console.log(`MATCH FOUND! WABA: ${w._id}, User: ${w.user_id}, Res:`, res.data);
    break;
  } catch (e) {
    // console.log(`Failed for ${w._id}: ${e.response?.data?.error?.message}`);
  }
}

// Also test WABA ID 3934107386754870
console.log('\nTesting tokens against WABA ID 3934107386754870...');
for (const w of wabas) {
  if (!w.access_token) continue;
  try {
    const res = await axios.get(`https://graph.facebook.com/v21.0/3934107386754870?fields=id,name`, {
      headers: { Authorization: `Bearer ${w.access_token}` }
    });
    console.log(`WABA MATCH FOUND! WABA: ${w._id}, User: ${w.user_id}, Res:`, res.data);
    break;
  } catch (e) {
    // console.log(`Failed for ${w._id}: ${e.response?.data?.error?.message}`);
  }
}

console.log('Done searching.');
process.exit(0);
