import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wapi';
await mongoose.connect(mongoUri);

const Campaign = mongoose.model('Campaign', new mongoose.Schema({}, { strict: false }));
const res = await Campaign.updateOne(
  { _id: new mongoose.Types.ObjectId('6ad649823aaf7c642a02ba8b') },
  { $set: { status: 'completed_with_errors', completed_at: new Date() } }
);
console.log('Updated stuck campaign:', res);

const c = await Campaign.findById('6ad649823aaf7c642a02ba8b').lean();
console.log('Campaign status is now:', c?.status);

await mongoose.disconnect();
