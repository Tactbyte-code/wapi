import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const wabas = await mongoose.connection.collection('whatsapp_wabas').find().toArray();
console.log('Total WABAs:', wabas.length);

for (const w of wabas) {
  const user = await mongoose.connection.collection('users').findOne({ _id: w.user_id });
  console.log({
    id: w._id,
    user_email: user?.email,
    waba_id: w.whatsapp_business_account_id,
    token_preview: w.access_token ? w.access_token.substring(0, 20) + '...' + w.access_token.substring(w.access_token.length - 10) : null,
    provider: w.provider,
    status: w.connection_status
  });
}

process.exit(0);
