import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const rUser = await mongoose.connection.collection('users').findOne({ email: 'ritambhowmick123@gmail.com' });
const rWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({ user_id: rUser._id });

try {
  const me = await axios.get('https://graph.facebook.com/v21.0/me', { headers: { Authorization: `Bearer ${rWaba.access_token}` } });
  console.log('Ritam /me:', me.data);
} catch (e) {
  console.log('Ritam /me error:', e.response?.data);
}

process.exit(0);
