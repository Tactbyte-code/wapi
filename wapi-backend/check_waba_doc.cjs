
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/wapi').then(async () => {
  const db = mongoose.connection.db;
  const waba = await db.collection('whatsapp_wabas').findOne({ _id: new mongoose.Types.ObjectId('6a8fd365572e106f662d918a') });
  console.log('WABA DOC:', JSON.stringify(waba, null, 2));

  process.exit(0);
});
