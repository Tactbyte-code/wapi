import mongoose from 'mongoose';
import axios from 'axios';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const setting = await mongoose.connection.collection('settings').findOne({});
const appId = setting.app_id;
const appSecret = setting.app_secret;
const appToken = `${appId}|${appSecret}`;

const wabas = await mongoose.connection.collection('whatsapp_wabas').find({}).toArray();

console.log('Checking scopes for all WABA tokens...');

const seenTokens = new Set();
for (const w of wabas) {
  if (!w.access_token || seenTokens.has(w.access_token)) continue;
  seenTokens.add(w.access_token);

  try {
    const res = await axios.get(`https://graph.facebook.com/debug_token?input_token=${w.access_token}&access_token=${appToken}`);
    const d = res.data.data;
    console.log({
      waba_doc_id: w._id,
      user_id: w.user_id,
      type: d.type,
      scopes: d.scopes,
      granular_targets: d.granular_scopes?.map(g => ({ scope: g.scope, targets: g.target_ids }))
    });
  } catch (e) {
    console.log(`Error for ${w._id}: ${e.message}`);
  }
}

process.exit(0);
