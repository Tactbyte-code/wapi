import mongoose from 'mongoose';
import axios from 'axios';

async function simulate() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
    
    const userId = new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a');
    // Find active session for this user
    const session = await mongoose.connection.db.collection('sessions')
        .findOne({ user_id: userId, status: 'active' }, { sort: { created_at: -1 } });
    
    if (!session) {
        console.log('No active session for 6a8ef2b2ad61cf63fffe2d9a, looking for any recent session...');
        const anySession = await mongoose.connection.db.collection('sessions')
            .find({ user_id: userId }).sort({ _id: -1 }).limit(1).toArray();
        console.log('Recent session:', anySession[0]);
        process.exit(1);
    }
    console.log('Using active session token, len:', session.session_token.length);
    const token = session.session_token;

    const contact = await mongoose.connection.db.collection('contacts').findOne({
        _id: new mongoose.Types.ObjectId('6a9bcbef463661adf6133a4c')
    });

    const template = await mongoose.connection.db.collection('templates').findOne({
        _id: new mongoose.Types.ObjectId('6ad63b078d296f200097f02b')
    });

    const payload = {
        name: `Direct Message - ${new Date().toLocaleString()}`,
        platform: 'instagram',
        template_id: template._id.toString(),
        template_name: template.template_name,
        recipient_type: 'specific_contacts',
        specific_contacts: [contact._id.toString()],
        avoid_unsubscribers: true,
        is_published: true,
        is_scheduled: false,
        carousel_cards_data: [
            {
                header: { link: 'https://app.profiterasoft.com/uploads/whatsapp/image/test1.png' },
                components: template.carousel_cards[0].components
            },
            {
                header: { link: 'https://app.profiterasoft.com/uploads/whatsapp/image/test2.png' },
                components: template.carousel_cards[1].components
            }
        ]
    };

    console.log('Sending POST to http://127.0.0.1:5000/api/campaigns ...');
    try {
        const res = await axios.post('http://127.0.0.1:5000/api/campaigns', payload, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 20000
        });
        console.log('Response status:', res.status, res.data);
    } catch (e) {
        console.log('Error calling /campaigns:', e.response?.status, JSON.stringify(e.response?.data) || e.message);
    }

    process.exit(0);
}

simulate().catch(e => { console.error('Simulate error:', e); process.exit(1); });
