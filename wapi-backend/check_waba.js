
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const userId = "6ac4d5f0314a929c4556375f";
const waba = await mongoose.connection.db.collection('whatsapp_wabas').findOne({ user_id: new mongoose.Types.ObjectId(userId) });
console.log("WABA registred_phone_number:", waba?.registred_phone_number);

const msgs = await mongoose.connection.db.collection('messages').find({ user_id: new mongoose.Types.ObjectId(userId) }).sort({ _id: -1 }).limit(3).toArray();
console.log("RECENT MSGS:", JSON.stringify(msgs.map(m => ({
  id: m._id,
  sender: m.sender_number,
  recipient: m.recipient_number,
  contact_id: m.contact_id,
  type: m.message_type
})), null, 2));

process.exit(0);
