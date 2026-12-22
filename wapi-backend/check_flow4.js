
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const db = mongoose.connection.db;

const flow4 = await db.collection('automation_flows').findOne({ _id: new mongoose.Types.ObjectId('6ac88fafaad64e7fff0f54aa') });
console.log('=== FLOW 4 (Published Today 05:08 UTC) ===');
console.log(JSON.stringify(flow4, null, 2));

process.exit(0);
