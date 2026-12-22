import mongoose from 'mongoose';
import './models/index.js';

await mongoose.connect('mongodb://localhost:27017/wapi');
const Permission = mongoose.model('Permission');
const Role = mongoose.model('Role');
const RolePermission = mongoose.model('RolePermission');
const User = mongoose.model('User');
const Contact = mongoose.model('Contact');

const perms = await Permission.find({ slug: /contact/ }).lean();
console.log('--- PERMISSIONS ---');
console.log(perms.map(p => ({ _id: p._id, slug: p.slug, name: p.name })));

const shetes = await User.find({ name: /Shetes/i }).lean();
console.log('--- USER SHETES ---');
console.log(shetes.map(u => ({ _id: u._id, name: u.name, role: u.role, role_id: u.role_id, owner_id: u.owner_id })));

if (shetes.length > 0) {
  const role = await Role.findById(shetes[0].role_id).lean();
  console.log('--- ROLE ---', role);
  const rp = await RolePermission.find({ role_id: shetes[0].role_id }).populate('permission_id').lean();
  console.log('--- ROLE PERMISSIONS ---', rp.map(r => r.permission_id?.slug));
}

const c = await Contact.find({ phone_number: /8454050613/ }).lean();
console.log('--- CONTACTS ---');
console.log(c.map(x => ({ _id: x._id, name: x.name, phone: x.phone_number, user_id: x.user_id, created_by: x.created_by, deleted_at: x.deleted_at })));

process.exit(0);
