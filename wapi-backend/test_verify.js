
import mongoose from 'mongoose';
import appointmentService from './services/appointment.service.js';

async function testSlotSelection() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
  const db = mongoose.connection.db;

  const contact = await db.collection('contacts').findOne({ phone_number: '918597672318' });
  const activeConfig = await db.collection('appointment_configs').findOne({ _id: new mongoose.Types.ObjectId('6adf65c5c0f4c8f4c1d99ead') });
  const phone = await db.collection('whatsapp_phone_numbers').findOne({ _id: activeConfig.waba_id }) 
             || await db.collection('whatsapp_phone_numbers').findOne({ deleted_at: null });

  console.log('Testing booking creation with active config:', activeConfig.name, activeConfig._id);
  console.log('Contact:', contact.name, contact.phone_number);

  const startTime = new Date();
  startTime.setDate(startTime.getDate() + 1);
  startTime.setHours(11, 0, 0, 0);
  const endTime = new Date(startTime.getTime() + 30 * 60000);

  // 1. Test createBooking
  const booking = await appointmentService.createBooking({
    configId: activeConfig._id,
    contactId: contact._id,
    userId: activeConfig.user_id,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    answers: { 'ijqll545s': 'Subojit', 'ukk7f7z20': '28', 'wu9c4ef57': 'Kolkata' },
    whatsappPhoneNumberId: phone._id
  });

  console.log('Booking successfully created:', booking._id);

  // 2. Test sendBookingStatusOptions
  console.log('Testing sendBookingStatusOptions...');
  const statusRes = await appointmentService.sendBookingStatusOptions(
    activeConfig.user_id,
    contact._id,
    booking._id,
    phone._id
  );
  console.log('Status options result:', statusRes);

  await mongoose.disconnect();
}

testSlotSelection().catch(console.error);
