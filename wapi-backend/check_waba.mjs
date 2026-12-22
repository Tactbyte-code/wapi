import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const cols = await mongoose.connection.db.listCollections().toArray();
const wabaCols = cols.map(c => c.name).filter(n => n.includes('waba') || n.includes('whatsapp'));
console.log('WABA collections:', wabaCols);

const wabaId = new mongoose.Types.ObjectId('6aed7990c6c06b4e02e19777');
for (const c of wabaCols) {
  const doc = await mongoose.connection.collection(c).findOne({ _id: wabaId });
  if (doc) {
    console.log(`Found in ${c}:`, JSON.stringify(doc, null, 2));
  }
}

// Also check campaigns and campaign logs for test1
const campaigns = await mongoose.connection.collection('campaigns').find({
  user_id: new mongoose.Types.ObjectId('6aed777dc6c06b4e02e19738')
}).toArray();
console.log('\n=== Campaigns ===');
for (const camp of campaigns) {
  console.log(camp._id, camp.name, camp.status, camp.total_recipients, camp.successful_sends, camp.failed_sends);
  if (camp.error_logs || camp.failed_recipients || camp.logs) {
    console.log('Error logs:', JSON.stringify(camp.error_logs || camp.failed_recipients || camp.logs, null, 2));
  }
}

process.exit(0);
