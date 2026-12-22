import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const s = await mongoose.connection.collection('settings').findOne({});
const tokenRes = await axios.get('https://graph.facebook.com/oauth/access_token?client_id=' + s.app_id + '&client_secret=' + s.app_secret + '&grant_type=client_credentials');
const res = await axios.get('https://graph.facebook.com/v22.0/' + s.app_id + '?fields=id,name,category,app_type&access_token=' + tokenRes.data.access_token);
console.log(res.data);
process.exit(0);
