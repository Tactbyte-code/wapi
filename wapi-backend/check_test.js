
const mongoose = require('mongoose');
require('dotenv').config({ path: '/var/www/wapi-backend/.env' });

async function run() {
    await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
    const user = await mongoose.connection.db.collection('users').findOne({ email: 'subhojeetkumar130012@gmail.com' });
    console.log('User:', user ? { id: user._id, email: user.email } : 'Not found');
    if (!user) return process.exit(0);

    const cols = await mongoose.connection.db.listCollections().toArray();
    console.log('All collections:', cols.map(c => c.name));

    // Look for flows / chatbot / automation
    const possibleCols = ['chatbots', 'automationflows', 'flows', 'autoreplies', 'bots', 'automations'];
    for (const c of possibleCols) {
        if (cols.some(x => x.name.toLowerCase() === c)) {
            const items = await mongoose.connection.db.collection(c).find({
                $or: [{ userId: user._id }, { user: user._id }, { createdBy: user._id }, { accountId: user._id }]
            }).toArray();
            console.log(`Collection ${c} found items:`, items.length);
            items.forEach(it => {
                console.log(`- Item [${it._id}] name: ${it.name || it.title || it.keyword || 'unnamed'}`);
            });
        }
    }
    process.exit(0);
}
run().catch(err => { console.error(err); process.exit(1); });
