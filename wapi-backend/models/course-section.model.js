import mongoose from 'mongoose';

const courseSectionSchema = new mongoose.Schema({
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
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
  deleted_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_sections'
});

courseSectionSchema.index({ course_id: 1, order: 1 });

export default mongoose.model('CourseSection', courseSectionSchema);
