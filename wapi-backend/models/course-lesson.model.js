import mongoose from 'mongoose';

const courseLessonSchema = new mongoose.Schema({
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  section_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CourseSection',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  order: {
    type: Number,
    default: 0
  },
  content_type: {
    type: String,
    enum: ['video', 'article', 'pdf', 'quiz'],
    default: 'video'
  },
  video_source: {
    type: String,
    enum: ['youtube', 'vimeo', 'direct', 'direct_url', 'custom', 'upload', 'embed'],
    default: 'youtube'
  },
  video_url: {
    type: String,
    default: ''
  },
  thumbnail_url: {
    type: String,
    default: ''
  },
  video_quality: {
    type: String,
    enum: ['auto', '1080p', '720p', '480p', '360p'],
    default: 'auto'
  },
  duration: {
    type: Number,
    default: 0
  },
  article_content: {
    type: String,
    default: ''
  },
  quiz_data: {
    passing_percentage: {
      type: Number,
      default: 70
    },
    questions: [{
      question: { type: String, required: true },
      options: [{ type: String, required: true }],
      correct_answer_index: { type: Number, required: true },
      explanation: { type: String, default: '' }
    }]
  },
  attachments: [{
    name: String,
    url: String,
    file_size: Number
  }],
  is_free_preview: {
    type: Boolean,
    default: false
  },
  drip_days: {
    type: Number,
    default: 0
  },
  deleted_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_lessons'
});

courseLessonSchema.index({ course_id: 1, section_id: 1, order: 1 });

export default mongoose.model('CourseLesson', courseLessonSchema);
