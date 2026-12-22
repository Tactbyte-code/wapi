import axios from 'axios';
import mongoose from 'mongoose';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const rWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({
  user_id: new mongoose.Types.ObjectId('6ac4d5f0314a929c4556375f')
});

console.log('Ritam phone ID: 1065435329986580');
try {
  const res = await axios.get(`https://graph.facebook.com/v21.0/1065435329986580?fields=id,display_phone_number,status,code_verification_status,quality_rating`, {
    headers: { Authorization: `Bearer ${rWaba.access_token}` }
  });
  console.log('Ritam Meta response:', res.data);
} catch (e) {
  console.log('Ritam Meta error:', e.response?.data || e.message);
}

process.exit(0);
