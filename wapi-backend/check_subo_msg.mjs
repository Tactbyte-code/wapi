import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const msgs = await mongoose.connection.collection('messages').find({
  recipient_number: { $regex: '6202341427' }
}).sort({ _id: -1 }).limit(5).toArray();

console.log('Found ' + msgs.length + ' messages for 6202341427:');
for (const m of msgs) {
  console.log(JSON.stringify({
    id: m._id,
    sender_number: m.sender_number,
    recipient_number: m.recipient_number,
    delivery_status: m.delivery_status,
    wa_status: m.wa_status,
    error: m.metadata?.failure_reason || m.error_message || m.metadata?.errors,
    template_id: m.template_id,
    content: m.content,
    createdAt: m.created_at || m.createdAt
  }, null, 2));
}

process.exit(0);
