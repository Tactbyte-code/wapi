
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const db = mongoose.connection.db;

const user = await db.collection('users').findOne({ email: 'ritambhowmick123@gmail.com' });
console.log('USER:', user ? { id: user._id, email: user.email, name: user.name, role_id: user.role_id, created_by: user.created_by } : 'NOT FOUND');

if (user) {
  const userId = user._id;
  const ownerId = user.created_by || user._id;
  console.log('Owner ID:', ownerId);

  // Check WABAs for this user/owner
  const wabas = await db.collection('whatsapp_wabas').find({
    $or: [{ user_id: userId }, { user_id: ownerId }]
  }).toArray();
  console.log('WABAS:', wabas.map(w => ({ id: w._id, name: w.name, phone: w.registred_phone_number, status: w.connection_status, is_active: w.is_active })));

  // Check phone numbers
  const phones = await db.collection('whatsapp_phone_numbers').find({
    $or: [{ user_id: userId }, { user_id: ownerId }]
  }).toArray();
  console.log('PHONES:', phones.map(p => ({ id: p._id, phone: p.phone_number, status: p.status })));

  // Check flows for this user/owner
  const flows = await db.collection('automation_flows').find({
    $or: [{ user_id: userId }, { user_id: ownerId }, { created_by: userId }]
  }).toArray();
  console.log('TOTAL FLOWS FOUND:', flows.length);
  for (const f of flows) {
    console.log({
      id: f._id,
      name: f.name,
      is_published: f.is_published,
      is_paused: f.is_paused,
      status: f.status,
      trigger_type: f.trigger_type,
      triggers: f.triggers,
      user_id: f.user_id,
      updated_at: f.updated_at
    });
  }

  // Find the flow named "new flow"
  const newFlow = flows.find(f => f.name && f.name.toLowerCase().includes('new flow'));
  if (newFlow) {
    console.log('=== FULL DETAILS OF "new flow" ===');
    console.log(JSON.stringify(newFlow, null, 2));
  }
}

process.exit(0);
