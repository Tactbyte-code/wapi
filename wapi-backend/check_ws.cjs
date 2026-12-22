
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/wapi').then(async () => {
  const db = mongoose.connection.db;
  const ws = await db.collection('workspaces').findOne({ _id: new mongoose.Types.ObjectId('6a8ef6f5ad61cf63fffe2ddf') });
  console.log('Workspace doc:', JSON.stringify(ws, null, 2));

  const wabas = await db.collection('whatsapp_wabas').find({ user_id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a') }).toArray();
  console.log('User wabas:', JSON.stringify(wabas.map(w => ({ id: w._id, name: w.name, waba_id: w.waba_id, phone: w.phone_number, status: w.status, is_active: w.is_active })), null, 2));

  process.exit(0);
});
