
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const msg = await mongoose.connection.db.collection('messages').findOne({ _id: new mongoose.Types.ObjectId("6ac739566beb38408beb0f86") });
console.log("MESSAGE:", JSON.stringify(msg, null, 2));

if (msg && msg.contact_id) {
  const contact = await mongoose.connection.db.collection('contacts').findOne({ _id: msg.contact_id });
  console.log("CONTACT:", JSON.stringify(contact, null, 2));
}

process.exit(0);
