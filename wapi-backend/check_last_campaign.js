const mongoose = require('mongoose');

async function main() {
  const config = require('/var/www/wapi-backend/config/db');
  // or connect via standard connection string
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crm');
  const Campaign = mongoose.model('Campaign', new mongoose.Schema({}, { strict: false }));
  const Message = mongoose.model('Message', new mongoose.Schema({}, { strict: false }));
  const Template = mongoose.model('Template', new mongoose.Schema({}, { strict: false }));

  const lastCamp = await Campaign.findOne().sort({ createdAt: -1 });
  console.log('=== LAST CAMPAIGN ===');
  console.log('ID:', lastCamp?._id);
  console.log('Platform:', lastCamp?.platform);
  console.log('Template ID:', lastCamp?.template_id);
  console.log('carousel_cards_data:', JSON.stringify(lastCamp?.carousel_cards_data, null, 2));

  if (lastCamp?.template_id) {
    const t = await Template.findById(lastCamp.template_id);
    console.log('=== TEMPLATE ===');
    console.log('Name:', t?.template_name);
    console.log('Type:', t?.template_type);
    console.log('carousel_cards:', JSON.stringify(t?.carousel_cards, null, 2));
  }

  const lastMsg = await Message.findOne().sort({ createdAt: -1 });
  console.log('=== LAST MESSAGE ===');
  console.log('ID:', lastMsg?._id);
  console.log('channel:', lastMsg?.channel);
  console.log('content:', lastMsg?.content);
  console.log('metadata:', JSON.stringify(lastMsg?.metadata, null, 2));
  console.log('attachments:', JSON.stringify(lastMsg?.attachments, null, 2));

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
