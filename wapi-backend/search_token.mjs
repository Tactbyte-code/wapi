import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wapi';
await mongoose.connect(mongoUri);

const doc = await mongoose.connection.db.collection('instagram_connections').findOne({ _id: new mongoose.Types.ObjectId('6a8fee0288dfd9ee8aaaeaea') });
const safeDoc = { ...doc };
if (safeDoc.access_token) safeDoc.access_token = safeDoc.access_token.substring(0, 15) + '...';
console.log(JSON.stringify(safeDoc, null, 2));

await mongoose.disconnect();
