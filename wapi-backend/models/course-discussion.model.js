import mongoose from 'mongoose';

const courseDiscussionSchema = new mongoose.Schema({
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  lesson_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CourseLesson',
    default: null,
    index: true
  },
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    default: null
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  author_name: {
    type: String,
    required: true,
    trim: true
  },
  author_role: {
    type: String,
    enum: ['student', 'instructor', 'admin'],
    default: 'student'
  },
  author_avatar: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    trim: true,
    default: ''
  },
  content: {
    type: String,
    trim: true,
    default: ''
  },
  audio_url: {
    type: String,
    default: ''
  },
  audio_duration: {
    type: Number,
    default: 0
  },
  video_url: {
    type: String,
    default: ''
  },
  attachments: [{
    name: String,
    url: String,
    file_type: String
  }],
  parent_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CourseDiscussion',
    default: null,
    index: true
  },
  likes_count: {
    type: Number,
    default: 0
  },
  liked_by: [{
    type: String
  }],
  replies_count: {
    type: Number,
    default: 0
  },
  is_pinned: {
    type: Boolean,
    default: false
  },
  is_resolved: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'hidden', 'deleted'],
    default: 'active',
    index: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_discussions'
});

courseDiscussionSchema.index({ course_id: 1, parent_id: 1, created_at: -1 });
courseDiscussionSchema.index({ course_id: 1, lesson_id: 1, created_at: -1 });

export default mongoose.model('CourseDiscussion', courseDiscussionSchema);
