
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const db = mongoose.connection.db;

const count = await db.collection('sessions').countDocuments();
const indexes = await db.collection('sessions').indexes();
console.log('Session collection count:', count);
console.log('Session indexes:', JSON.stringify(indexes, null, 2));

const apptIndexes = await db.collection('appointment_configs').indexes();
console.log('Appointment configs indexes:', JSON.stringify(apptIndexes, null, 2));

const contactIndexes = await db.collection('contacts').indexes();
console.log('Contacts indexes:', JSON.stringify(contactIndexes, null, 2));

process.exit(0);
