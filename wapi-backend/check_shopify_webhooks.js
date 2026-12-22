
import mongoose from 'mongoose';
import axios from 'axios';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const cfg = await mongoose.connection.db.collection('shopify_configurations').findOne({ user_id: new mongoose.Types.ObjectId("6ac4d5f0314a929c4556375f") });

if (cfg && cfg.admin_api_access_token) {
  try {
    const res = await axios.get(`https://${cfg.shop_domain}/admin/api/2024-01/webhooks.json`, {
      headers: {
        'X-Shopify-Access-Token': cfg.admin_api_access_token
      }
    });
    console.log("REGISTERED WEBHOOKS ON SHOPIFY:", JSON.stringify(res.data.webhooks, null, 2));
  } catch (err) {
    console.error("Error fetching webhooks:", err.response?.data || err.message);
  }
}
process.exit(0);
