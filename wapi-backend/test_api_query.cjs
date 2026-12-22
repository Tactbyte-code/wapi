
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/wapi').then(async () => {
  const db = mongoose.connection.db;
  const user = await db.collection('users').findOne({ _id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a') });
  
  // Let's test the query used in getConfigs:
  // query = { user_id: req.user.owner_id, deleted_at: null };
  // if (waba_id) query.waba_id = waba_id;
  
  const waba_id_str = '6a8fd365572e106f662d918a';
  
  // 1. With string waba_id
  const res1 = await db.collection('appointment_configs').find({
    user_id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a'),
    deleted_at: null,
    waba_id: waba_id_str
  }).toArray();
  console.log('Direct Mongo find with string waba_id:', res1.length);

  // 2. With ObjectId waba_id
  const res2 = await db.collection('appointment_configs').find({
    user_id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a'),
    deleted_at: null,
    waba_id: new mongoose.Types.ObjectId(waba_id_str)
  }).toArray();
  console.log('Direct Mongo find with ObjectId waba_id:', res2.length);

  // 3. Without waba_id
  const res3 = await db.collection('appointment_configs').find({
    user_id: new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a'),
    deleted_at: null
  }).toArray();
  console.log('Direct Mongo find without waba_id:', res3.length);

  process.exit(0);
});
