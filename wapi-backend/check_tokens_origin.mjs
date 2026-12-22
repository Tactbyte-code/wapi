import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const gWaba = await mongoose.connection.collection('whatsapp_wabas').findOne({
  whatsapp_business_account_id: '3934107386754870'
});

console.log('Rigve WABA document:');
console.log(JSON.stringify(gWaba, null, 2));

// Check if there are other records or history
const logs = await mongoose.connection.collection('system.profile').find({
  'ns': 'wapi.whatsapp_wabas'
}).limit(5).toArray();
console.log('Profiler logs:', logs.length);

process.exit(0);
