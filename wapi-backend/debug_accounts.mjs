import mongoose from 'mongoose';

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
  
  const conn1 = await mongoose.connection.collection('instagram_connections').findOne({'pages.page_id': '17841432150912789'});
  const conn2 = await mongoose.connection.collection('instagram_connections').findOne({username: 'srianjanadriastrocenter___'});
  
  console.log('--- ACCOUNT 1 ---');
  console.log('username:', conn1 ? conn1.username : 'null');
  console.log('name:', conn1 ? conn1.name : 'null');
  console.log('user_id:', conn1 ? conn1.user_id : 'null');
  console.log('pages:', conn1 && conn1.pages ? conn1.pages.map(p => ({page_id: p.page_id, instagram_account_id: p.instagram_account_id, name: p.page_name})) : []);
  
  console.log('--- ACCOUNT 2 ---');
  console.log('username:', conn2 ? conn2.username : 'null');
  console.log('name:', conn2 ? conn2.name : 'null');
  console.log('user_id:', conn2 ? conn2.user_id : 'null');
  console.log('pages:', conn2 && conn2.pages ? conn2.pages.map(p => ({page_id: p.page_id, instagram_account_id: p.instagram_account_id, name: p.page_name})) : []);
  
  const u1 = conn1 ? await mongoose.connection.collection('users').findOne({_id: conn1.user_id}) : null;
  const u2 = conn2 ? await mongoose.connection.collection('users').findOne({_id: conn2.user_id}) : null;
  console.log('User 1 Email:', u1 ? u1.email : 'null');
  console.log('User 2 Email:', u2 ? u2.email : 'null');

  process.exit(0);
}
run();
