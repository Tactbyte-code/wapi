import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const settings = await mongoose.connection.collection('settings').find().toArray();
for (const s of settings) {
  console.log('Setting keys:', Object.keys(s));
  console.log('app_id:', s.app_id);
  console.log('permanent_access_token preview:', s.permanent_access_token ? s.permanent_access_token.substring(0, 25) + '...' : null);
  console.log('system_user_token preview:', s.system_user_access_token ? s.system_user_access_token.substring(0, 25) + '...' : null);
}

process.exit(0);
