import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const camp = await mongoose.connection.collection('campaigns').findOne({ name: 'test1' });
console.log('Campaign full doc:', JSON.stringify(camp, null, 2));

process.exit(0);
