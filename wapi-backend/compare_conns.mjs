import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

console.log('=== INSTAGRAM CONNECTIONS ===');
const igConns = await mongoose.connection.collection('instagram_connections').find({}).toArray();
for (const c of igConns) {
  console.log('ID:', c._id, 'username:', c.username, 'user_id:', c.user_id, 'is_active:', c.is_active);
  console.log('Token prefix:', c.access_token ? c.access_token.substring(0, 15) : 'none');
  console.log('Pages:', JSON.stringify(c.pages, null, 2));
}

console.log('=== FACEBOOK CONNECTIONS ===');
const fbConns = await mongoose.connection.collection('facebook_connections').find({}).toArray();
for (const c of fbConns) {
  console.log('ID:', c._id, 'user_id:', c.user_id, 'name:', c.name, 'is_active:', c.is_active);
  console.log('Pages:', JSON.stringify(c.pages, null, 2));
}

console.log('=== FACEBOOK PAGES ===');
const fbPages = await mongoose.connection.collection('facebook_pages').find({}).toArray();
for (const p of fbPages) {
  console.log('Page:', p.name, 'page_id:', p.page_id, 'ig_account_id:', p.instagram_account_id, 'user_id:', p.user_id);
}

process.exit(0);
