import mongoose from 'mongoose';

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
    const campaigns = await mongoose.connection.db.collection('campaigns')
        .find({})
        .sort({ created_at: -1 })
        .limit(5)
        .toArray();
    console.log('Recent 5 campaigns:');
    campaigns.forEach(c => {
        console.log({
            _id: c._id,
            name: c.name,
            platform: c.platform,
            channel: c.channel,
            status: c.status,
            total_leads: c.total_leads,
            processed_leads: c.processed_leads,
            successful_leads: c.successful_leads,
            failed_leads: c.failed_leads,
            created_at: c.created_at,
            type: c.type,
            template_id: c.template_id
        });
    });

    const recentJobs = await mongoose.connection.db.collection('campaign_jobs')
        .find({})
        .sort({ created_at: -1 })
        .limit(5)
        .toArray()
        .catch(() => []);
    console.log('Recent 5 campaign_jobs:', recentJobs.length);

    process.exit(0);
}
main();
