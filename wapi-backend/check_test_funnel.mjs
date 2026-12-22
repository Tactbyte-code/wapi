import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const funnel = await mongoose.connection.collection('kanbanfunnels').findOne({ name: 'test' });
console.log('Funnel test:');
console.log(JSON.stringify(funnel, null, 2));

// Check item 'Subo'
const item = await mongoose.connection.collection('kanbanitems').findOne({
  $or: [
    { 'data.title': /subo/i },
    { 'data.name': /subo/i }
  ]
});
console.log('\nKanban item Subo:');
console.log(JSON.stringify(item, null, 2));

process.exit(0);
