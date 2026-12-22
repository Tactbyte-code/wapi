import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const user = await mongoose.connection.collection('users').findOne({ email: 'rigve.info@gmail.com' });
const phone = await mongoose.connection.collection('whatsapp_phone_numbers').findOne({ user_id: user._id, deleted_at: null });
const waba = await mongoose.connection.collection('whatsapp_wabas').findOne({ _id: phone.waba_id });

console.log('Phone ID:', phone.phone_number_id);
console.log('Display phone:', phone.display_phone_number);
console.log('WABA ID:', waba.whatsapp_business_account_id);
console.log('Access token preview:', waba.access_token.substring(0, 20) + '...');

const apiUrl = `https://graph.facebook.com/v21.0/${phone.phone_number_id}/messages`;

const payload = {
  messaging_product: "whatsapp",
  recipient_type: "individual",
  to: "919714753056",
  type: "template",
  template: {
    name: "diwali",
    language: {
      code: "en_GB"
    },
    components: []
  }
};

try {
  const res = await axios.post(apiUrl, payload, {
    headers: {
      Authorization: `Bearer ${waba.access_token}`,
      'Content-Type': 'application/json'
    }
  });
  console.log('SUCCESS:', res.data);
} catch (err) {
  console.log('FAILED:');
  console.log('Status:', err.response?.status);
  console.log('Error data:', JSON.stringify(err.response?.data, null, 2));
}

process.exit(0);
