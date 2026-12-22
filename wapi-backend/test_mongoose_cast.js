
import mongoose from 'mongoose';
import { AppointmentConfig } from './models/index.js';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const owner_id = new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a');
const waba_id_str = '6a8fd365572e106f662d918a';

// Query with string waba_id
const query1 = {
  user_id: owner_id,
  deleted_at: null,
  waba_id: waba_id_str
};
const res1 = await AppointmentConfig.find(query1);
console.log('Mongoose find with string waba_id:', res1.length);

// Query with ObjectId waba_id
const query2 = {
  user_id: owner_id,
  deleted_at: null,
  waba_id: new mongoose.Types.ObjectId(waba_id_str)
};
const res2 = await AppointmentConfig.find(query2);
console.log('Mongoose find with ObjectId waba_id:', res2.length);

// Query with invalid or different waba_id
const query3 = {
  user_id: owner_id,
  deleted_at: null,
  waba_id: ''
};
const res3 = await AppointmentConfig.find(query3);
console.log('Mongoose find with empty string waba_id:', res3.length);

process.exit(0);
