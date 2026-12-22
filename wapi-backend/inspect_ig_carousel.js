import mongoose from 'mongoose';
import Template from './models/template.model.js';

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
    const t = await Template.findById('6ad63b078d296f200097f02b').lean();
    console.log('Template igcaraseltemp:', JSON.stringify(t, null, 2));
    process.exit(0);
}
main();
