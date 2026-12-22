import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

// Find campaign test1
const camp = await mongoose.connection.collection('campaigns').findOne({ name: 'test1' });
console.log('Campaign test1:', camp?._id, camp?.name, camp?.status);

const campItems = await mongoose.connection.collection('campaign_items').find({
  campaign_id: camp._id
}).toArray();
console.log('Campaign items count:', campItems.length);
for (const item of campItems) {
  console.log(JSON.stringify(item, null, 2));
}

// Check if there are messages with this error
const errMsgs = await mongoose.connection.collection('messages').find({
  user_id: camp.user_id
}).toArray();
console.log('User messages count:', errMsgs.length);
for (const m of errMsgs) {
  console.log({
    id: m._id,
    recipient: m.recipient_number,
    status: m.delivery_status || m.status,
    metadata: m.metadata
  });
}

process.exit(0);
