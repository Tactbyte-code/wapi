import mongoose from 'mongoose';
import './models/index.js';
await mongoose.connect('mongodb://localhost:27017/wapi');
const Contact = mongoose.model('Contact');
const User = mongoose.model('User');
const Role = mongoose.model('Role');
const RolePermission = mongoose.model('RolePermission');

const contacts = await Contact.find({
  $or: [
    { phone_number: { $regex: '84540506' } },
    { name: { $regex: 'jai', $options: 'i' } }
  ]
}).lean();

console.log('Found contacts count:', contacts.length);
for (const c of contacts) {
  console.log('Contact:', {
    _id: c._id,
    name: c.name,
    phone: c.phone_number,
    user_id: c.user_id,
    created_by: c.created_by,
    deleted_at: c.deleted_at
  });
  const u = await User.findById(c.user_id).populate('role_id').lean();
  console.log('Contact user:', {
    _id: u?._id,
    name: u?.name,
    email: u?.email,
    role: u?.role,
    role_id: u?.role_id
  });
  if (u?.role_id) {
    const rps = await RolePermission.find({ role_id: u.role_id._id }).populate('permission_id').lean();
    console.log('Role permissions for', u.role_id.name, ':', rps.map(r => r.permission_id?.slug).filter(s => s?.includes('contact')));
  }
}

process.exit(0);
