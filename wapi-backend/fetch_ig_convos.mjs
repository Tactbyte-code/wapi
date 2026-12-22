import mongoose from 'mongoose';
import axios from 'axios';

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
  const conn = await mongoose.connection.collection('instagram_connections').findOne({username: 'srianjanadriastrocenter___'});
  const token = conn.access_token;
  
  try {
    const res = await axios.get('https://graph.instagram.com/v22.0/me/conversations?fields=id,updated_time,participants,messages{id,message,created_time,from,to}&access_token=' + token);
    console.log('CONVERSATIONS FOR srianjanadriastrocenter___:');
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log('Error fetching conversations:', err.response ? err.response.data : err.message);
  }
  process.exit(0);
}
run();
