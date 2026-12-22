
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/wapi').then(async () => {
  const db = mongoose.connection.db;
  const cfg = await db.collection('appointment_configs').findOne({ _id: new mongoose.Types.ObjectId('6adf65c5c0f4c8f4c1d99ead') });
  console.log('=== Config 6adf ===');
  console.log(JSON.stringify(cfg, null, 2));

  const all = await db.collection('appointment_configs').find({ user_id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a') }).toArray();
  console.log('=== All configs for user ===');
  for (const c of all) {
    console.log({ id: c._id.toString(), name: c.name, workspace_id: c.workspace_id?.toString(), status: c.status, deleted_at: c.deleted_at, created_at: c.created_at });
  }

  const user = await db.collection('users').findOne({ _id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a') });
  console.log('User active_workspace_id:', user?.active_workspace_id?.toString(), 'current_workspace:', user?.current_workspace?.toString());

  const workspaces = await db.collection('workspaces').find({ user_id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a') }).toArray();
  console.log('Workspaces:', workspaces.map(w => ({ id: w._id.toString(), name: w.name })));

  process.exit(0);
});
