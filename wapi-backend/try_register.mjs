import axios from 'axios';
import mongoose from 'mongoose';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const waba = await mongoose.connection.collection('whatsapp_wabas').findOne({
  user_id: new mongoose.Types.ObjectId('6aed777dc6c06b4e02e19738')
});

const token = waba.access_token;
const phoneId = "1296281593558520";

console.log('Attempting to register phone number:', phoneId);
console.log('WABA ID:', waba.whatsapp_business_account_id);
console.log('Token preview:', token.substring(0, 20) + '...');

try {
  const res = await axios.post(
    `https://graph.facebook.com/v21.0/${phoneId}/register`,
    {
      messaging_product: "whatsapp",
      pin: "123456"
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  console.log('Registration SUCCESS:', res.data);
} catch (err) {
  console.log('Registration FAILED:');
  console.log('Status:', err.response?.status);
  console.log('Data:', JSON.stringify(err.response?.data, null, 2));
}

process.exit(0);
