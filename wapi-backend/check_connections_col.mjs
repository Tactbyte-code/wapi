import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const conns = await mongoose.connection.collection('whatsapp_connections').find().toArray();
console.log('whatsapp_connections count:', conns.length);
for (const c of conns) {
  console.log({
    id: c._id,
    user_id: c.user_id,
    phone_number_id: c.phone_number_id,
    waba_id: c.whatsapp_business_account_id
  });
}

process.exit(0);
