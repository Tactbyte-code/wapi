import mongoose from 'mongoose';

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
    const t = await mongoose.connection.db.collection('templates').findOne({
        _id: new mongoose.Types.ObjectId('6a9e64a2e7dd32a896faa67b')
    });
    console.log('Template:', JSON.stringify(t, null, 2));
    process.exit(0);
}
main();
