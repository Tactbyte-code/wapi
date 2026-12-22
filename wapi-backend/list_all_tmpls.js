import mongoose from 'mongoose';
import Template from './models/template.model.js';

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
    const tmpls = await Template.find({}).lean();
    console.log(`Total templates: ${tmpls.length}`);
    tmpls.forEach(t => {
        console.log({
            _id: t._id,
            name: t.template_name,
            platform: t.platform,
            type: t.template_type,
            user_id: t.user_id,
            workspace_id: t.workspace_id,
            deleted_at: t.deleted_at
        });
    });
    process.exit(0);
}
main();
