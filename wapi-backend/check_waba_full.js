
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const userId = "6ac4d5f0314a929c4556375f";

const waba = await mongoose.connection.db.collection('whatsapp_wabas').findOne({ user_id: new mongoose.Types.ObjectId(userId) });
console.log("WABA FIELDS:", JSON.stringify(waba, null, 2));

const phones = await mongoose.connection.db.collection('whatsapp_phone_numbers').find({ user_id: new mongoose.Types.ObjectId(userId) }).toArray();
console.log("PHONES:", JSON.stringify(phones, null, 2));

process.exit(0);
