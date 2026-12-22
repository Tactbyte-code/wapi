import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const connAstro = await mongoose.connection.collection('instagram_connections').findOne({username: 'srianjanadriastrocenter___'});
const token = connAstro.access_token;

// Try sending text to 17841432150912789
try {
  const res = await axios.post('https://graph.instagram.com/v22.0/me/messages?access_token=' + token, {
    recipient: { id: '17841432150912789' },
    message: { text: 'Test reply from astro' }
  });
  console.log('Success:', res.data);
} catch(e) {
  console.log('Error sending to 17841432150912789:', e.response ? e.response.data : e.message);
}

process.exit(0);
