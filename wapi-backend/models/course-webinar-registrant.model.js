import mongoose from 'mongoose';

const courseWebinarRegistrantSchema = new mongoose.Schema({
  webinar_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CourseWebinar',
    required: true,
    index: true
  },
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: false,
    index: true
  },
  first_name: {
    type: String,
    required: false,
    trim: true,
    default: ''
  },
  last_name: {
    type: String,
    required: false,
    trim: true,
    default: ''
  },
  name: {
    type: String,
    required: true,
    trim: true,
    default: 'Guest Attendee'
  },
  email: {
    type: String,
    required: false,
    trim: true,
    lowercase: true,
    default: ''
  },
  phone_number: {
    type: String,
    required: false,
    trim: true,
    default: '',
    index: true
  },
  session_id: {
    type: String,
    default: ''
  },
  session_time: {
    type: String,
    default: 'Instant / Live Session'
  },
  custom_field_1: {
    type: String,
    default: ''
  },
  custom_field_2: {
    type: String,
    default: ''
  },
  has_attended: {
    type: Boolean,
    default: false,
    index: true
  },
  attended_at: {
    type: Date,
    default: null
  },
  total_time_seconds: {
    type: Number,
    default: 0
  },
  total_time_minutes: {
    type: Number,
    default: 0
  },
  farthest_point_seconds: {
    type: Number,
    default: 0
  },
  farthest_point_percentage: {
    type: Number,
    default: 0
  },
  last_ping_at: {
    type: Date,
    default: null
  },
  poll_answers: [{
    poll_id: { type: String, default: '' },
    question: { type: String, default: '' },
    selected_option: { type: String, default: '' },
    answered_at: { type: Date, default: Date.now }
  }],
  notes: {
    type: String,
    default: ''
  },
  call_status: {
    type: String,
    enum: ['pending', 'called', 'converted', 'not_interested'],
    default: 'pending'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_webinar_registrants'
});

courseWebinarRegistrantSchema.index({ webinar_id: 1, phone_number: 1 });
courseWebinarRegistrantSchema.index({ webinar_id: 1, created_at: -1 });

export default mongoose.model('CourseWebinarRegistrant', courseWebinarRegistrantSchema);
