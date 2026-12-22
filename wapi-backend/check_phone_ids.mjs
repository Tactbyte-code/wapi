import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const numbers = await mongoose.connection.collection('whatsapp_phone_numbers').find({
  deleted_at: null
}).toArray();

console.log('Total phone numbers:', numbers.length);
for (const n of numbers) {
  const user = await mongoose.connection.collection('users').findOne({ _id: n.user_id });
  console.log({
    user_email: user?.email,
    display_phone_number: n.display_phone_number,
    phone_number_id: n.phone_number_id,
    waba_id: n.waba_id
  });
}

process.exit(0);
