
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const res = await mongoose.connection.db.collection('shopify_configurations').updateOne(
  { _id: new mongoose.Types.ObjectId("6ac5f86db84be41508e458ff") },
  { $set: { myshopify_domain: "gk68r9-ag.myshopify.com" } }
);
console.log("Updated config with myshopify_domain:", res);
process.exit(0);
