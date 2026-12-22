
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const MessageBot = mongoose.model('MessageBot', new mongoose.Schema({}, {strict: false}), 'message_bots');
const Chatbot = mongoose.model('Chatbot', new mongoose.Schema({}, {strict: false}), 'chatbots');
const AutomationFlow = mongoose.model('AutomationFlow', new mongoose.Schema({}, {strict: false}), 'automation_flows');
const AiModel = mongoose.model('AiModel', new mongoose.Schema({}, {strict: false}), 'ai_models');
const Contact = mongoose.model('Contact', new mongoose.Schema({}, {strict: false}), 'contacts');

console.log('=== MESSAGE BOTS (Keyword bots) ===');
const bots = await MessageBot.find({ deleted_at: null }).lean();
console.log('Total MessageBots:', bots.length);
for (const b of bots) {
  console.log({
    id: b._id.toString(),
    title: b.title,
    status: b.status,
    matching_method: b.matching_method,
    keywords: b.keywords,
    reply_type: b.reply_type,
    account_id: b.account_id,
    workspace_id: b.workspace_id?.toString()
  });
}

console.log('=== CHATBOTS (AI Agents) ===');
const cbs = await Chatbot.find({ deleted_at: null }).populate('ai_model').lean();
console.log('Total Chatbots:', cbs.length);
for (const c of cbs) {
  console.log({
    id: c._id.toString(),
    name: c.name,
    status: c.status,
    ai_model: c.ai_model ? { id: c.ai_model._id?.toString(), name: c.ai_model.name, provider: c.ai_model.provider, model_id: c.ai_model.model_id } : null,
    has_api_key: !!c.api_key,
    api_key_length: c.api_key ? c.api_key.length : 0,
    workspace_id: c.workspace_id?.toString(),
    user_id: c.user_id?.toString(),
    message_limit: c.message_limit
  });
}

console.log('=== AUTOMATION FLOWS ===');
const flows = await AutomationFlow.find({ deleted_at: null }).lean();
console.log('Total Flows:', flows.length);
for (const f of flows) {
  console.log({
    id: f._id.toString(),
    name: f.name,
    is_active: f.is_active,
    status: f.status,
    workspace_id: f.workspace_id?.toString(),
    triggers: f.triggers?.length,
    nodes: f.nodes?.length
  });
}

console.log('=== RECENT CONTACTS CHATBOT STATUS ===');
const contactsWithChatbot = await Contact.find({
  $or: [
    { assigned_chatbot: { $ne: null } },
    { chatbot_paused: true }
  ]
}).sort({ updated_at: -1 }).limit(10).lean();
console.log('Contacts with assigned_chatbot or chatbot_paused:', contactsWithChatbot.length);
for (const ct of contactsWithChatbot) {
  console.log({
    id: ct._id.toString(),
    name: ct.name,
    phone_number: ct.phone_number,
    assigned_chatbot: ct.assigned_chatbot?.toString(),
    chatbot_paused: ct.chatbot_paused,
    ai_message_count: ct.ai_message_count
  });
}

process.exit(0);
