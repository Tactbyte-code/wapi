
import mongoose from 'mongoose';
import unifiedService from '/var/www/wapi-backend/services/whatsapp/unified-whatsapp.service.js';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const userId = "6ac4d5f0314a929c4556375f";

const chats = await unifiedService.getRecentChats(userId);
console.log("CHATS TYPE:", typeof chats, "IS_ARRAY:", Array.isArray(chats));
console.log("CHATS KEYS:", Object.keys(chats || {}));
console.log("CHATS DATA:", JSON.stringify(chats, null, 2));

process.exit(0);
