import mongoose from 'mongoose';

const courseWebinarSchema = new mongoose.Schema({
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  scheduled_at: {
    type: Date,
    required: true,
    index: true
  },
  duration_minutes: {
    type: Number,
    default: 60
  },
  // video_type: 'youtube' = YouTube URL, 'upload' = local/S3 uploaded video
  video_type: {
    type: String,
    enum: ['youtube', 'upload'],
    default: 'youtube'
  },
  youtube_url: {
    type: String,
    required: false,
    default: '',
    trim: true
  },
  youtube_video_id: {
    type: String,
    default: ''
  },
  // For uploaded pre-recorded videos
  video_url: {
    type: String,
    default: ''
  },
  video_filename: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['scheduled', 'live', 'completed', 'cancelled'],
    default: 'scheduled',
    index: true
  },
  is_chat_enabled: {
    type: Boolean,
    default: true
  },
  chat_messages: [{
    sender_name: { type: String, required: true },
    sender_type: { type: String, enum: ['student', 'instructor'], default: 'student' },
    sender_phone: { type: String, default: '' },
    message: { type: String, required: true },
    is_pinned: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now }
  }],
  // WebinarGenie Schedule & Session Settings
  instant_watch_enabled: {
    type: Boolean,
    default: true
  },
  just_in_time_enabled: {
    type: Boolean,
    default: true
  },
  just_in_time_interval_minutes: {
    type: Number,
    default: 15
  },
  scheduled_sessions: [{
    session_type: { type: String, enum: ['ongoing', 'specific'], default: 'ongoing' },
    day: { type: String, default: 'everyday' },
    date: { type: String, default: '' },
    time: { type: String, default: '12:00 PM' },
    time_zone: { type: String, default: 'Asia/Kolkata' },
    time_hours: { type: Number, default: 12 },
    time_minutes: { type: Number, default: 0 },
    is_active: { type: Boolean, default: true }
  }],
  blockout_dates: [{
    date: { type: String, default: '' },
    reason: { type: String, default: '' }
  }],
  brand_image_url: {
    type: String,
    default: ''
  },
  attendee_sign_in_required: {
    type: Boolean,
    default: false
  },
  password_enabled: {
    type: Boolean,
    default: false
  },
  room_password: {
    type: String,
    default: ''
  },
  // Evergreen / Simulated Live Watch Room Settings
  duration_seconds: {
    type: Number,
    default: 3600
  },
  show_brand_logo: {
    type: Boolean,
    default: true
  },
  redirect_after_webinar_ends: {
    type: Boolean,
    default: false
  },
  redirect_url: {
    type: String,
    default: ''
  },
  waiting_image_url: {
    type: String,
    default: ''
  },
  allow_fullscreen: {
    type: Boolean,
    default: true
  },
  is_simulated_live: {
    type: Boolean,
    default: true
  },
  // Chat Simulator messages triggered at specific video timestamps
  simulated_chat: [{
    sender_name: { type: String, required: true },
    message: { type: String, required: true },
    time_seconds: { type: Number, required: true },
    is_pinned: { type: Boolean, default: false }
  }],
  // Timed CTA Offer popups during video playback
  timeline_offers: [{
    title: { type: String, required: true },
    description: { type: String, default: '' },
    button_text: { type: String, default: 'Claim Offer Now' },
    button_url: { type: String, required: true },
    price: { type: String, default: '' },
    image_url: { type: String, default: '' },
    time_seconds: { type: Number, required: true },
    duration_seconds: { type: Number, default: 300 }
  }],
  // Timed Polls during video playback
  timeline_polls: [{
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    time_seconds: { type: Number, required: true }
  }],
  // Timed Handouts / PDF Downloads during playback
  timeline_handouts: [{
    title: { type: String, required: true },
    file_url: { type: String, required: true },
    time_seconds: { type: Number, required: true }
  }],
  reminders_sent: {
    type: Boolean,
    default: false
  },
  reminders_sent_at: {
    type: Date,
    default: null
  },
  deleted_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_webinars'
});

courseWebinarSchema.index({ course_id: 1, scheduled_at: 1 });

export default mongoose.model('CourseWebinar', courseWebinarSchema);
