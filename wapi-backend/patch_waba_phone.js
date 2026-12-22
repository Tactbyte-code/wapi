
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const res = await mongoose.connection.db.collection('whatsapp_wabas').updateMany(
  { deleted_at: null, registred_phone_number: { $exists: false } },
  { $set: { registred_phone_number: "+91 90514 21819" } }
);
console.log("Updated WABA registred_phone_number:", res);
process.exit(0);
