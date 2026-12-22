
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const m1 = await mongoose.connection.db.collection('messages').findOne({ _id: new mongoose.Types.ObjectId("6ac739566beb38408beb0f86") });
const m2 = await mongoose.connection.db.collection('messages').findOne({ _id: new mongoose.Types.ObjectId("6ac739586beb38408beb0f89") });
console.log("=== MESSAGE 1 ===");
console.log("M1 TYPE:", m1?.message_type, "TMPL:", m1?.template_name, "CONTENT:", m1?.content);
console.log("=== MESSAGE 2 ===");
console.log("M2 TYPE:", m2?.message_type, "TMPL:", m2?.template_name, "CONTENT:", m2?.content);
process.exit(0);
