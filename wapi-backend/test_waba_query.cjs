
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/wapi').then(async () => {
  const db = mongoose.connection.db;
  const ws = await db.collection('workspaces').findOne({ _id: new mongoose.Types.ObjectId('6a8ef6f5ad61cf63fffe2ddf') });

  // Test 1: with ObjectId in $in
  const test1 = await db.collection('whatsapp_wabas').find({
    workspace_id: { $in: [ws._id] }
  }).toArray();
  console.log('Query with ObjectId in $in count:', test1.length);

  // Test 2: with String in $in
  const test2 = await db.collection('whatsapp_wabas').find({
    workspace_id: { $in: [ws._id.toString()] }
  }).toArray();
  console.log('Query with String in $in count:', test2.length);

  // Check WhatsappWaba mongoose model definition
  const { WhatsappWaba } = await import('./models/whatsapp-waba.model.js');
  console.log('WhatsappWaba schema workspace_id:', WhatsappWaba.schema.paths.workspace_id);

  const testMongoose = await WhatsappWaba.find({
    user_id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a'),
    workspace_id: { $in: [ws._id] },
    deleted_at: null
  }).lean();
  console.log('Mongoose query count:', testMongoose.length);
  if (testMongoose.length > 0) {
    console.log('Mongoose found waba:', testMongoose[0]._id, 'workspace_id:', testMongoose[0].workspace_id);
  }

  process.exit(0);
});
