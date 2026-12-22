
import mongoose from 'mongoose';
import { Workspace, WhatsappWaba } from './models/index.js';

await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const userId = new mongoose.Types.ObjectId('6a8ef2b2ad61cf63fffe2d9a');
const workspaces = await Workspace.find({
    user_id: userId,
    deleted_at: null
}).sort({ createdAt: -1 }).lean();

const connectedWabas = await WhatsappWaba.find({
    user_id: userId,
    workspace_id: { $in: workspaces.map(ws => ws._id) },
    deleted_at: null
}).lean();

console.log('Workspaces:', workspaces);
console.log('Connected Wabas:', connectedWabas);

const result = workspaces.map(ws => {
    const waba = connectedWabas.find(w => w.workspace_id && w.workspace_id.toString() === ws._id.toString());
    return {
        _id: ws._id,
        name: ws.name,
        waba_id: waba ? waba._id : null
    };
});
console.log('Result:', result);

process.exit(0);
