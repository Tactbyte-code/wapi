import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const connProf = await mongoose.connection.collection('instagram_connections').findOne({username: 'profitera_software'});
const token = connProf.access_token;

try {
  const res = await axios.get('https://graph.instagram.com/v22.0/1800904671164038?fields=id,username,name&access_token=' + token);
  console.log('Resolved 1800904671164038:', res.data);
  
  // Find connection with that username
  const targetConn = await mongoose.connection.collection('instagram_connections').findOne({
    $or: [
      { username: res.data.username },
      { name: res.data.username }
    ],
    is_active: true
  });
  console.log('Target Connection found:', targetConn ? targetConn.username : 'None', targetConn ? targetConn.user_id : '');
} catch(e) {
  console.log('Error:', e.response ? e.response.data : e.message);
}

process.exit(0);
