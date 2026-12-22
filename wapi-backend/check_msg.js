import mongoose from 'mongoose';

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
    const msg = await mongoose.connection.db.collection('messages').findOne({
        _id: new mongoose.Types.ObjectId('6ad65fa6685ca9edd28b2670')
    });
    console.log('Message 6ad65fa6685ca9edd28b2670:', JSON.stringify(msg, null, 2));

    const latestMsgs = await mongoose.connection.db.collection('messages')
        .find({})
        .sort({ created_at: -1 })
        .limit(5)
        .toArray();
    console.log('Latest 5 messages:');
    latestMsgs.forEach(m => console.log(m._id, m.created_at, m.platform, m.message_type, m.direction, m.content || m.text));

    process.exit(0);
}
main();
