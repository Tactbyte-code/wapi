
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/wapi').then(async () => {
  const Flow = mongoose.model('Flow', new mongoose.Schema({}, { strict: false }), 'automation_flows');
  const flow = await Flow.findById('6aa188e4ab29d9122048c344');
  console.log('Flow name:', flow.name);
  const condNodes = flow.nodes.filter(n => n.type && n.type.includes('cond'));
  for (const cn of condNodes) {
    console.log('Node ID:', cn.id, 'type:', cn.type, 'params:', JSON.stringify(cn.parameters, null, 2));
  }
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });
