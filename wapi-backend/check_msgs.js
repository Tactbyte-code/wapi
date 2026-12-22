
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const db = mongoose.connection.db;

const userId = new mongoose.Types.ObjectId('6ac4d5f0314a929c4556375f');
const wabaId = new mongoose.Types.ObjectId('6ac4db29314a929c45563b3e');

// Find latest messages for this user
const msgs = await db.collection('messages').find({
  $or: [{ user_id: userId }, { waba_id: wabaId }]
}).sort({ created_at: -1 }).limit(10).toArray();

console.log('LATEST MESSAGES:');
for (const m of msgs) {
  console.log({
    id: m._id,
    type: m.type,
    direction: m.direction || (m.from_me ? 'OUTGOING' : 'INCOMING'),
    content: m.content || m.text || m.message,
    status: m.status,
    created_at: m.created_at,
    contact_id: m.contact_id
  });
}

process.exit(0);
