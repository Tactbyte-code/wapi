
import mongoose from 'mongoose';
import './models/index.js';
import Chatbot from './models/chatbot.model.js';
import Contact from './models/contact.model.js';
import WhatsAppPhoneNumber from './models/whatsapp-phone-number.model.js';
import { sendAutomatedReply } from './utils/automated-response.service.js';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

// 1. Check Chatbot
const bot = await Chatbot.findById('6a9f7efc4fdd4b0d55794dd2').lean();
console.log('1. Chatbot state in DB:', { id: bot._id, name: bot.name, status: bot.status });

// 2. Get a test contact and phone number
const phone = await WhatsAppPhoneNumber.findOne({ status: 'connected', deleted_at: null }).lean();
console.log('2. Connected Phone:', phone ? phone.display_phone_number : 'None');

let contact = await Contact.findOne({ phone_number: '919999999999' });
if (!contact) {
  contact = await Contact.create({
    first_name: 'Test',
    phone_number: '919999999999',
    user_id: bot.user_id,
    assigned_chatbot: bot._id
  });
} else {
  contact.assigned_chatbot = bot._id;
  await contact.save();
}

console.log('3. Contact before message:', { id: contact._id, assigned_chatbot: contact.assigned_chatbot });

// 4. Test sendAutomatedReply with AI
console.log('4. Invoking sendAutomatedReply...');
const startTime = Date.now();
try {
  const result = await sendAutomatedReply({
    wabaId: phone?.waba_id,
    contactId: contact._id,
    replyType: 'chatbot',
    replyId: bot._id.toString(),
    senderNumber: contact.phone_number,
    incomingText: 'Hello! Can you help me learn about your pricing and features?',
    userId: bot.user_id,
    whatsappPhoneNumberId: phone?._id
  });
  console.log(`5. Automated reply executed in ${(Date.now() - startTime) / 1000}s, result:`, result);
} catch (e) {
  console.error('Error invoking sendAutomatedReply:', e);
}

// 5. Verify contact preserved in DB
const updatedContact = await Contact.findById(contact._id).lean();
console.log('6. Contact after message:', { id: updatedContact._id, assigned_chatbot: updatedContact.assigned_chatbot, ai_count: updatedContact.ai_message_count });

process.exit(0);
