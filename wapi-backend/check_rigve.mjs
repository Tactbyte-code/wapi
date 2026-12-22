import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const user = await mongoose.connection.collection('users').findOne({ email: 'rigve.info@gmail.com' });
console.log('User:', user?._id, user?.name, user?.email);

if (user) {
  const uid = user._id;

  // Phone numbers
  const phoneNumbers = await mongoose.connection.collection('whatsapp_phone_numbers').find({
    $or: [{ user_id: uid }, { userId: uid }]
  }).toArray();
  console.log('\n=== WhatsApp Phone Numbers ===');
  for (const p of phoneNumbers) {
    console.log(JSON.stringify(p, null, 2));
  }

  // WABA
  const wabas = await mongoose.connection.collection('whatsapp_business_accounts').find({
    $or: [{ user_id: uid }, { userId: uid }]
  }).toArray();
  console.log('\n=== WhatsApp Business Accounts ===');
  for (const w of wabas) {
    console.log(JSON.stringify(w, null, 2));
  }

  // Check recent failed messages / campaigns
  const msgs = await mongoose.connection.collection('messages').find({
    user_id: uid
  }).sort({ _id: -1 }).limit(3).toArray();
  console.log('\n=== Recent Messages ===');
  for (const m of msgs) {
    console.log({
      id: m._id,
      recipient: m.recipient_number,
      delivery_status: m.delivery_status,
      wa_status: m.wa_status,
      failure_reason: m.metadata?.failure_reason || m.error_message || m.metadata?.error
    });
  }
}

process.exit(0);
