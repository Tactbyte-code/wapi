import mongoose from 'mongoose';
import Campaign from './models/campaign.model.js';
import Template from './models/template.model.js';
import Contact from './models/contact.model.js';

async function test() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
    
    const contactId = '6a9bcbef463661adf6133a4c';
    const contact = await Contact.findById(contactId);
    console.log('Contact found:', contact ? { _id: contact._id, name: contact.name, ig_id: contact.instagram_scoped_id, last_inbound: contact.last_incoming_message_at } : 'NOT FOUND');

    const template = await Template.findOne({ template_name: 'igcarousel1mup' });
    console.log('Template found:', template ? { _id: template._id, name: template.template_name, type: template.template_type, platform: template.platform } : 'NOT FOUND');

    // Check platform filter logic in campaign.controller.js
    const platform = 'instagram';
    const platformFilter = {};
    if (platform === 'instagram') {
      platformFilter.instagram_scoped_id = { $exists: true, $ne: '' };
      platformFilter.last_incoming_message_at = { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) };
    }

    const specificQuery = {
      _id: { $in: [new mongoose.Types.ObjectId(contactId)] },
      user_id: contact.user_id,
      deleted_at: null,
      ...platformFilter
    };

    const matchedContacts = await Contact.find(specificQuery);
    console.log('Matched contacts with platform filter:', matchedContacts.length);

    process.exit(0);
}
test().catch(e => { console.error(e); process.exit(1); });
