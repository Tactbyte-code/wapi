
import mongoose from 'mongoose';
import appointmentService from './services/appointment.service.js';

async function testConfirm() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
  const db = mongoose.connection.db;

  const contact = await db.collection('contacts').findOne({ phone_number: '918597672318' });
  const activeConfig = await db.collection('appointment_configs').findOne({ _id: new mongoose.Types.ObjectId('6adf65c5c0f4c8f4c1d99ead') });
  const phone = await db.collection('whatsapp_phone_numbers').findOne({ _id: activeConfig.waba_id }) 
             || await db.collection('whatsapp_phone_numbers').findOne({ deleted_at: null });

  const booking = await db.collection('appointment_bookings').findOne({ contact_id: contact._id }, { sort: { created_at: -1 } });

  console.log('Testing sendAppointmentTemplate for Confirm on booking:', booking._id);
  const result = await appointmentService.sendAppointmentTemplate(
    activeConfig.user_id,
    contact._id,
    activeConfig.confirm_template_id,
    booking,
    'confirm',
    phone._id
  );
  console.log('Confirm template sent result:', result);

  await mongoose.disconnect();
}

testConfirm().catch(console.error);
